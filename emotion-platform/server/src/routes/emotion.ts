import express from 'express';
import { EmotionLog } from '../models/EmotionLog';
import { Session } from '../models/Session';
import { User } from '../models/User';
import { protect, AuthRequest } from '../middleware/auth';

const router = express.Router();

// POST /api/emotion/log - Log an emotion detection result
router.post('/log', protect, async (req: AuthRequest, res: express.Response) => {
  try {
    const { emotion, confidence, courseId, lessonId, sessionId } = req.body;

    let session;
    if (sessionId) {
      session = await Session.findById(sessionId);
    }
    if (!session) {
      // Create or find active session
      session = await Session.findOneAndUpdate(
        { userId: req.userId, isActive: true },
        { $setOnInsert: { userId: req.userId, courseId, startTime: new Date() } },
        { upsert: true, new: true }
      );
    }

    const log = await EmotionLog.create({
      userId: req.userId,
      sessionId: session._id,
      emotion,
      confidence,
      courseId,
      lessonId,
      timestamp: new Date()
    });

    // Update session emotion summary
    const summary = (session.emotionSummary as any) || {};
    summary[emotion] = (summary[emotion] || 0) + 1;
    
    // Find dominant emotion
    const dominant = Object.entries(summary).sort((a: any, b: any) => b[1] - a[1])[0]?.[0] || emotion;
    
    await Session.findByIdAndUpdate(session._id, {
      emotionSummary: summary,
      dominantEmotion: dominant
    });

    // Get adaptive content suggestion based on emotion
    const suggestion = getAdaptiveSuggestion(emotion);

    res.json({ log, suggestion });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/emotion/history - Get user's emotion history
router.get('/history', protect, async (req: AuthRequest, res: express.Response) => {
  try {
    const { limit = 50, days = 7 } = req.query;
    const since = new Date();
    since.setDate(since.getDate() - Number(days));

    const logs = await EmotionLog.find({
      userId: req.userId,
      timestamp: { $gte: since }
    })
      .sort({ timestamp: -1 })
      .limit(Number(limit))
      .populate('courseId', 'title');

    // Aggregate emotion counts
    const emotionCounts: Record<string, number> = {};
    logs.forEach(log => {
      emotionCounts[log.emotion] = (emotionCounts[log.emotion] || 0) + 1;
    });

    // Daily breakdown
    const dailyData = buildDailyData(logs, Number(days));

    res.json({ logs, emotionCounts, dailyData });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/emotion/stats - Emotion stats for dashboard
router.get('/stats', protect, async (req: AuthRequest, res: express.Response) => {
  try {
    const logs = await EmotionLog.find({ userId: req.userId })
      .sort({ timestamp: -1 })
      .limit(200);

    const emotionCounts: Record<string, number> = {};
    logs.forEach(log => {
      emotionCounts[log.emotion] = (emotionCounts[log.emotion] || 0) + 1;
    });

    const total = logs.length;
    const emotionPercentages = Object.entries(emotionCounts).map(([emotion, count]) => ({
      emotion,
      count,
      percentage: total > 0 ? Math.round((count / total) * 100) : 0
    }));

    const recentEmotions = logs.slice(0, 10).map(l => ({
      emotion: l.emotion,
      confidence: l.confidence,
      timestamp: l.timestamp
    }));

    res.json({ emotionCounts, emotionPercentages, recentEmotions, total });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/emotion/session/start
router.post('/session/start', protect, async (req: AuthRequest, res: express.Response) => {
  try {
    const { courseId } = req.body;
    
    // End any existing active session
    await Session.updateMany(
      { userId: req.userId, isActive: true },
      { isActive: false, endTime: new Date() }
    );

    const session = await Session.create({
      userId: req.userId,
      courseId,
      startTime: new Date(),
      isActive: true
    });

    res.json(session);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/emotion/session/end
router.post('/session/end', protect, async (req: AuthRequest, res: express.Response) => {
  try {
    const { sessionId, progress } = req.body;
    
    const session = await Session.findById(sessionId);
    if (!session) return res.status(404).json({ message: 'Session not found' });

    const endTime = new Date();
    const duration = Math.round((endTime.getTime() - session.startTime.getTime()) / 60000); // minutes

    const updatedSession = await Session.findByIdAndUpdate(sessionId, {
      endTime,
      duration,
      isActive: false,
      progress: progress || session.progress
    }, { new: true });

    // Update user total study time
    await User.findByIdAndUpdate(req.userId, {
      $inc: { totalStudyTime: duration }
    });

    res.json(updatedSession);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

function getAdaptiveSuggestion(emotion: string) {
  const suggestions: Record<string, any> = {
    confused: {
      type: 'simplify',
      message: "You seem confused. Let's try a simpler explanation!",
      actions: ['Show simpler content', 'Give hints', 'Show examples'],
      contentMode: 'simple'
    },
    focused: {
      type: 'advance',
      message: "Great focus! Ready for more advanced content?",
      actions: ['Continue lesson', 'Try advanced topic'],
      contentMode: 'advanced'
    },
    neutral: {
      type: 'engage',
      message: "Let's make this more interactive!",
      actions: ['Take a quick quiz', 'Watch animation', 'Try exercise'],
      contentMode: 'interactive'
    },
    happy: {
      type: 'reward',
      message: "You're doing amazing! Keep it up!",
      actions: ['Earn badge', 'Share progress', 'Bonus challenge'],
      contentMode: 'normal'
    },
    sad: {
      type: 'encourage',
      message: "Don't give up! You can do this.",
      actions: ['Take a short break', 'Revisit basics', 'Ask for help'],
      contentMode: 'simple'
    },
    angry: {
      type: 'help',
      message: "Feeling frustrated? AI tutor is here to help!",
      actions: ['Open AI help', 'Step back', 'Breathing exercise'],
      contentMode: 'help'
    },
    surprise: {
      type: 'explore',
      message: "Interesting reaction! Want to explore more?",
      actions: ['Learn more', 'See related topic'],
      contentMode: 'normal'
    },
    fear: {
      type: 'reassure',
      message: "It's okay to find this challenging. Take it step by step.",
      actions: ['Break it down', 'See examples', 'Ask tutor'],
      contentMode: 'simple'
    }
  };
  return suggestions[emotion] || suggestions['neutral'];
}

function buildDailyData(logs: any[], days: number) {
  const data = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    const dayLogs = logs.filter(l => l.timestamp.toISOString().startsWith(dateStr));
    const emotions: Record<string, number> = {};
    dayLogs.forEach(l => {
      emotions[l.emotion] = (emotions[l.emotion] || 0) + 1;
    });
    
    data.push({ date: dateStr, total: dayLogs.length, ...emotions });
  }
  return data;
}

export default router;
