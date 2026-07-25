import express from 'express';
import { User } from '../models/User';
import { Course } from '../models/Course';
import { EmotionLog } from '../models/EmotionLog';
import { Session } from '../models/Session';
import { protect, adminOnly, AuthRequest } from '../middleware/auth';

const router = express.Router();

// GET /api/dashboard/student - Student dashboard data
router.get('/student', protect, async (req: AuthRequest, res: express.Response) => {
  try {
    const userId = req.userId;

    const user = await User.findById(userId).populate('enrolledCourses');
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Recent sessions
    const sessions = await Session.find({ userId })
      .sort({ startTime: -1 })
      .limit(10)
      .populate('courseId', 'title thumbnail category');

    // Total study time (minutes -> hours)
    const totalStudyHours = Math.round(user.totalStudyTime / 60 * 10) / 10;

    // Emotion stats (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentLogs = await EmotionLog.find({
      userId,
      timestamp: { $gte: sevenDaysAgo }
    }).sort({ timestamp: -1 });

    const emotionCounts: Record<string, number> = {};
    recentLogs.forEach(log => {
      emotionCounts[log.emotion] = (emotionCounts[log.emotion] || 0) + 1;
    });

    // Daily study data for chart (last 7 days)
    const studyChart = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const dayName = date.toLocaleDateString('en', { weekday: 'short' });

      const daySessions = sessions.filter(s =>
        s.startTime.toISOString().startsWith(dateStr)
      );
      const dayMinutes = daySessions.reduce((sum, s) => sum + s.duration, 0);

      studyChart.push({ day: dayName, minutes: dayMinutes, hours: +(dayMinutes / 60).toFixed(1) });
    }

    // Recommended courses (not enrolled)
    const enrolledIds = user.enrolledCourses.map((c: any) => c._id);
    const recommended = await Course.find({ _id: { $nin: enrolledIds } }).limit(4);

    // Progress per enrolled course
    const courseProgress = await Promise.all(
      (user.enrolledCourses as any[]).map(async (course: any) => {
        const courseSessions = await Session.find({ userId, courseId: course._id });
        const avgProgress = courseSessions.length
          ? Math.round(courseSessions.reduce((s, ses) => s + ses.progress, 0) / courseSessions.length)
          : 0;
        return {
          course: {
            id: course._id,
            title: course.title,
            thumbnail: course.thumbnail,
            category: course.category
          },
          progress: Math.min(avgProgress, 100),
          sessionsCount: courseSessions.length
        };
      })
    );

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        totalStudyHours,
        streakDays: user.streakDays,
        enrolledCount: user.enrolledCourses.length
      },
      emotionCounts,
      studyChart,
      recentSessions: sessions.slice(0, 5),
      recommendedCourses: recommended,
      courseProgress
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/dashboard/admin - Admin dashboard
router.get('/admin', protect, adminOnly, async (req: AuthRequest, res: express.Response) => {
  try {
    const [totalUsers, totalCourses, totalSessions, recentUsers, recentLogs] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      Course.countDocuments(),
      Session.countDocuments(),
      User.find({ role: 'student' }).sort({ createdAt: -1 }).limit(10).select('-password'),
      EmotionLog.find().sort({ timestamp: -1 }).limit(100)
    ]);

    // Emotion distribution across all users
    const emotionCounts: Record<string, number> = {};
    recentLogs.forEach(log => {
      emotionCounts[log.emotion] = (emotionCounts[log.emotion] || 0) + 1;
    });

    // New users per day (last 7 days)
    const userGrowth = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const start = new Date(date.setHours(0, 0, 0, 0));
      const end = new Date(date.setHours(23, 59, 59, 999));
      const count = await User.countDocuments({ createdAt: { $gte: start, $lte: end } });
      userGrowth.push({
        day: start.toLocaleDateString('en', { weekday: 'short' }),
        users: count
      });
    }

    const courses = await Course.find().sort({ enrolledCount: -1 });

    res.json({
      stats: {
        totalUsers,
        totalCourses,
        totalSessions,
        totalEmotionLogs: await EmotionLog.countDocuments()
      },
      emotionCounts,
      userGrowth,
      recentUsers,
      courses
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
