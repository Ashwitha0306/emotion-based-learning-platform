import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../components/layout/Navbar';
import { useEmotionDetection } from '../hooks/useEmotionDetection';
import api from '../lib/api';
import { Course, AdaptiveSuggestion, EMOTION_CONFIG } from '../types';
import {
  Camera, CameraOff, Brain, Play, Square, ChevronRight,
  Lightbulb, Zap, HelpCircle, Trophy, AlertTriangle, RefreshCw,
  CheckCircle, X, BookOpen, Clock
} from 'lucide-react';

const LESSON_CONTENT: Record<string, { normal: string; simple: string; advanced: string; hints: string[]; examples: string[]; quiz: { q: string; opts: string[]; correct: number }[] }> = {
  default: {
    normal: `## Introduction to the Topic

Welcome to this lesson! In this section, we'll explore the core concepts that form the foundation of this subject.

**Key Learning Objectives:**
- Understand the fundamental principles
- Apply concepts to real-world scenarios  
- Build a strong foundation for advanced topics

The journey of learning starts with curiosity. As you progress through this material, remember that understanding comes in layers — start with the basics and build up from there.

Each concept we cover today connects to broader ideas you'll encounter throughout this course. Stay engaged, ask questions, and don't hesitate to revisit sections that need more attention.`,

    simple: `## Let's Break This Down Simply 🌟

Think of this like building blocks. We start with the most basic pieces:

**Step 1:** The main idea is actually quite straightforward...

**Step 2:** Let's use an everyday example to make it crystal clear...

**Step 3:** Now you try it yourself with this simple exercise...

Remember: Every expert was once a beginner! Take it one step at a time. 🎯`,

    advanced: `## Deep Dive: Advanced Concepts 🚀

Since you're focused and ready, let's explore the deeper mechanics:

**Advanced Analysis:**
The underlying principles connect to broader theoretical frameworks. Consider how this concept interfaces with adjacent topics and creates emergent properties when combined...

**Technical Implementation:**
When applying this in practice, consider edge cases, optimization strategies, and scalability concerns...

**Research Frontier:**
Current studies suggest novel applications in fields like AI, quantum computing, and bioinformatics...`,

    hints: [
      '💡 Think about how this relates to something you already know',
      '🔍 Break the problem into smaller, manageable parts',
      '📝 Try writing out what you understand so far',
      '🤔 Ask yourself: what is the core question being asked?'
    ],

    examples: [
      '📌 Example 1: In everyday life, this works like traffic lights...',
      '📌 Example 2: In technology, think about how GPS works...',
      '📌 Example 3: In nature, birds migrating use similar principles...'
    ],

    quiz: [
      { q: 'What is the most important concept introduced in this lesson?', opts: ['Memorization', 'Understanding principles', 'Speed reading', 'Note taking'], correct: 1 },
      { q: 'How should you approach difficult material?', opts: ['Skip it', 'Break it into parts', 'Read faster', 'Give up'], correct: 1 },
      { q: 'What connects advanced topics to basic ones?', opts: ['Nothing', 'Luck', 'Foundational principles', 'Time'], correct: 2 },
    ]
  }
};

export default function LearningSession() {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [contentMode, setContentMode] = useState<'normal' | 'simple' | 'advanced' | 'interactive' | 'help'>('normal');
  const [suggestion, setSuggestion] = useState<AdaptiveSuggestion | null>(null);
  const [showSuggestion, setShowSuggestion] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [currentHint, setCurrentHint] = useState(0);
  const [badge, setBadge] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastEmotionRef = useRef<string>('');

  const { emotion, isDetecting, error: camError, videoRef, canvasRef, startDetection, stopDetection, history } = useEmotionDetection(6000);

  // Load course
  useEffect(() => {
    if (!courseId || courseId === 'undefined') {
      navigate('/courses');
      return;
    }
    api.get(`/courses/${courseId}`).then(r => setCourse(r.data)).catch(() => navigate('/courses'));
  }, [courseId, navigate]);

  // Start session
  useEffect(() => {
    if (!courseId || courseId === 'undefined') return;
    api.post('/emotion/session/start', { courseId })
      .then(r => setSessionId(r.data._id))
      .catch(console.error);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [courseId]);

  // Timer
  useEffect(() => {
    timerRef.current = setInterval(() => setElapsedTime(t => t + 1), 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  // Progress over time
  useEffect(() => {
    const prog = Math.min(Math.floor(elapsedTime / 3), 100);
    setProgress(prog);
  }, [elapsedTime]);

  // React to emotion changes
  useEffect(() => {
    if (!emotion || emotion.emotion === lastEmotionRef.current) return;
    lastEmotionRef.current = emotion.emotion;

    // Log to backend
    if (sessionId) {
      api.post('/emotion/log', {
        emotion: emotion.emotion,
        confidence: emotion.confidence,
        courseId,
        sessionId
      }).then(r => {
        if (r.data.suggestion) {
          setSuggestion(r.data.suggestion);
          setShowSuggestion(true);
          // Auto-apply content mode
          if (r.data.suggestion.contentMode !== 'normal') {
            setContentMode(r.data.suggestion.contentMode);
          }
          // Show badge for happy
          if (emotion.emotion === 'happy') {
            setBadge('🏆 Focus Champion!');
            setTimeout(() => setBadge(null), 4000);
          }
          // Show quiz for neutral
          if (emotion.emotion === 'neutral' && Math.random() > 0.5) {
            setTimeout(() => setShowQuiz(true), 2000);
          }
        }
      }).catch(console.error);
    }
  }, [emotion, sessionId, courseId]);

  const handleEndSession = async () => {
    stopDetection();
    if (sessionId) {
      await api.post('/emotion/session/end', { sessionId, progress }).catch(console.error);
    }
    navigate('/dashboard');
  };

  const formatTime = (s: number) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  const content = LESSON_CONTENT.default;
  const currentContent = contentMode === 'simple' ? content.simple :
    contentMode === 'advanced' ? content.advanced : content.normal;
  const currentQuiz = content.quiz[Math.floor(Math.random() * content.quiz.length)];

  const ec = emotion ? EMOTION_CONFIG[emotion.emotion] : null;

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">

          {/* Top bar */}
          <div className="flex items-center justify-between mb-6 glass p-4 rounded-2xl">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{course?.thumbnail ?? '📚'}</span>
              <div>
                <h1 className="font-display font-semibold text-white">{course?.title ?? 'Loading...'}</h1>
                <div className="flex items-center gap-3 text-xs text-white/40">
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{formatTime(elapsedTime)}</span>
                  <span className="flex items-center gap-1"><BookOpen className="w-3 h-3" />Lesson 1</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {/* Progress */}
              <div className="hidden md:flex items-center gap-2">
                <span className="text-xs text-white/40">Progress</span>
                <div className="w-24 h-1.5 rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-gradient-to-r from-primary-500 to-accent-500 transition-all"
                    style={{ width: `${progress}%` }} />
                </div>
                <span className="text-xs text-white/60">{progress}%</span>
              </div>
              <button onClick={handleEndSession}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all text-sm">
                <Square className="w-3.5 h-3.5" />
                End Session
              </button>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Main content */}
            <div className="lg:col-span-2 space-y-6">

              {/* Content Mode Tabs */}
              <div className="flex gap-2 flex-wrap">
                {(['normal', 'simple', 'advanced'] as const).map(mode => (
                  <button key={mode} onClick={() => setContentMode(mode)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                      contentMode === mode
                        ? 'bg-primary-500/20 border border-primary-500/40 text-primary-300'
                        : 'bg-white/5 border border-white/10 text-white/50 hover:text-white hover:bg-white/10'
                    }`}>
                    {mode === 'normal' ? '📖 Standard' : mode === 'simple' ? '🌟 Simplified' : '🚀 Advanced'}
                  </button>
                ))}
              </div>

              {/* Lesson content */}
              <motion.div key={contentMode} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="glass-card p-8 min-h-[400px]">
                <div className="prose prose-invert max-w-none">
                  {currentContent.split('\n').map((line, i) => {
                    if (line.startsWith('## ')) return <h2 key={i} className="font-display text-2xl font-bold gradient-text mb-4">{line.slice(3)}</h2>;
                    if (line.startsWith('**') && line.endsWith('**')) return <h3 key={i} className="font-semibold text-white/90 mt-4 mb-2">{line.slice(2, -2)}</h3>;
                    if (line.startsWith('- ')) return <li key={i} className="text-white/70 ml-4 mb-1">{line.slice(2)}</li>;
                    if (line.trim() === '') return <div key={i} className="mb-3" />;
                    return <p key={i} className="text-white/70 leading-relaxed mb-3">{line}</p>;
                  })}
                </div>
              </motion.div>

              {/* Hints (when confused) */}
              {contentMode === 'simple' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
                  <h3 className="font-display font-semibold text-white flex items-center gap-2 mb-4">
                    <Lightbulb className="w-5 h-5 text-yellow-400" />
                    Helpful Hints
                  </h3>
                  <div className="space-y-3">
                    {content.hints.map((hint, i) => (
                      <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                        className="flex items-start gap-3 p-3 rounded-xl bg-yellow-500/5 border border-yellow-500/20 text-white/70 text-sm">
                        {hint}
                      </motion.div>
                    ))}
                  </div>
                  <div className="mt-4">
                    <h4 className="text-sm font-medium text-white/60 mb-2">Examples:</h4>
                    {content.examples.map((ex, i) => (
                      <p key={i} className="text-sm text-white/50 mb-2">{ex}</p>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Navigation */}
              <div className="flex items-center justify-between">
                <button className="btn-secondary flex items-center gap-2 text-sm">
                  ← Previous
                </button>
                <button className="btn-primary flex items-center gap-2 text-sm">
                  Next Lesson <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right sidebar */}
            <div className="space-y-4">
              {/* Webcam */}
              <div className="glass-card p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-medium text-white/80 text-sm flex items-center gap-2">
                    <Brain className="w-4 h-4 text-primary-400" />
                    Emotion Monitor
                  </h3>
                  <div className={`w-2 h-2 rounded-full ${isDetecting ? 'bg-green-400 animate-pulse' : 'bg-gray-500'}`} />
                </div>

                {/* Video preview */}
                <div className="relative rounded-xl overflow-hidden bg-dark-800 aspect-video mb-3">
                  <video ref={videoRef} autoPlay muted playsInline
                    className="w-full h-full object-cover mirror"
                    style={{ transform: 'scaleX(-1)' }} />
                  <canvas ref={canvasRef} className="hidden" />
                  {!isDetecting && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-dark-800">
                      <Camera className="w-8 h-8 text-white/20 mb-2" />
                      <p className="text-xs text-white/30">Camera inactive</p>
                    </div>
                  )}
                  {isDetecting && emotion && ec && (
                    <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
                      <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium ${ec.bg}`}>
                        <span>{ec.emoji}</span>
                        <span className={ec.color}>{ec.label}</span>
                      </div>
                      <div className="px-2 py-1 rounded-lg bg-black/50 text-xs text-white/70">
                        {emotion.confidence}%
                      </div>
                    </div>
                  )}
                </div>

                {camError && (
                  <div className="text-xs text-yellow-400/80 bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-2 mb-3">
                    ⚠️ {camError}
                  </div>
                )}

                <button onClick={isDetecting ? stopDetection : startDetection}
                  className={`w-full py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all ${
                    isDetecting
                      ? 'bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20'
                      : 'btn-primary'
                  }`}>
                  {isDetecting ? <><CameraOff className="w-4 h-4" />Stop Detection</> : <><Camera className="w-4 h-4" />Start Detection</>}
                </button>
              </div>

              {/* Current emotion */}
              {emotion && ec && (
                <motion.div key={emotion.emotion} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                  className={`glass-card p-4 border ${ec.bg}`}>
                  <div className="flex items-center gap-3">
                    <div className="text-4xl">{ec.emoji}</div>
                    <div>
                      <p className={`font-display font-bold text-lg ${ec.color}`}>{ec.label}</p>
                      <p className="text-xs text-white/40">{emotion.confidence}% confidence</p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Emotion History */}
              {history.length > 0 && (
                <div className="glass-card p-4">
                  <h3 className="text-sm font-medium text-white/60 mb-3">Recent Detections</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {history.slice(0, 8).map((h, i) => {
                      const cfg = EMOTION_CONFIG[h.emotion];
                      return (
                        <div key={i} className={`badge border ${cfg?.bg ?? ''} ${cfg?.color ?? ''}`}>
                          {cfg?.emoji} {cfg?.label}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quick actions */}
              <div className="glass-card p-4">
                <h3 className="text-sm font-medium text-white/60 mb-3">Quick Actions</h3>
                <div className="space-y-2">
                  <button onClick={() => setShowQuiz(true)}
                    className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm text-white/70 hover:text-white transition-all">
                    <HelpCircle className="w-4 h-4 text-blue-400" />
                    Take Quiz
                  </button>
                  <button onClick={() => setContentMode('simple')}
                    className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm text-white/70 hover:text-white transition-all">
                    <Lightbulb className="w-4 h-4 text-yellow-400" />
                    Show Hints
                  </button>
                  <button onClick={() => setContentMode('advanced')}
                    className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm text-white/70 hover:text-white transition-all">
                    <Zap className="w-4 h-4 text-purple-400" />
                    Advanced Mode
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Adaptive Suggestion Banner */}
      <AnimatePresence>
        {showSuggestion && suggestion && (
          <motion.div
            initial={{ opacity: 0, y: 80, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 80, x: '-50%' }}
            className="fixed bottom-6 left-1/2 z-50 w-full max-w-lg px-4">
            <div className="glass-card p-4 border border-primary-500/30 shadow-glow">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <Brain className="w-5 h-5 text-primary-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-white">{suggestion.message}</p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {suggestion.actions.map(action => (
                        <button key={action}
                          onClick={() => { setContentMode(suggestion.contentMode); setShowSuggestion(false); }}
                          className="badge bg-primary-500/20 text-primary-300 border border-primary-500/30 hover:bg-primary-500/30 transition-all cursor-pointer">
                          {action}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <button onClick={() => setShowSuggestion(false)} className="text-white/30 hover:text-white/60 transition-colors flex-shrink-0">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Badge popup */}
      <AnimatePresence>
        {badge && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: -20 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-50">
            <div className="glass-card px-6 py-4 border border-yellow-500/40 shadow-glow text-center">
              <div className="text-3xl mb-1">🏆</div>
              <div className="text-yellow-400 font-display font-bold">{badge}</div>
              <div className="text-xs text-white/40 mt-1">You're in a great mood!</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quiz Modal */}
      <AnimatePresence>
        {showQuiz && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              className="glass-card p-8 max-w-lg w-full border border-primary-500/20">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-display text-xl font-bold gradient-text flex items-center gap-2">
                  <HelpCircle className="w-5 h-5" /> Quick Quiz
                </h3>
                <button onClick={() => { setShowQuiz(false); setQuizAnswer(null); setQuizSubmitted(false); }}
                  className="text-white/30 hover:text-white/60 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-white/80 mb-6 text-lg">{currentQuiz.q}</p>

              <div className="space-y-3 mb-6">
                {currentQuiz.opts.map((opt, i) => (
                  <button key={i} onClick={() => !quizSubmitted && setQuizAnswer(i)}
                    className={`w-full p-3.5 rounded-xl text-left text-sm border transition-all ${
                      quizSubmitted
                        ? i === currentQuiz.correct
                          ? 'border-green-500/50 bg-green-500/10 text-green-400'
                          : i === quizAnswer && i !== currentQuiz.correct
                          ? 'border-red-500/50 bg-red-500/10 text-red-400'
                          : 'border-white/10 text-white/30'
                        : quizAnswer === i
                        ? 'border-primary-500/50 bg-primary-500/10 text-primary-300'
                        : 'border-white/10 text-white/60 hover:border-white/20 hover:text-white'
                    }`}>
                    <span className="font-mono text-xs mr-2 opacity-50">{String.fromCharCode(65 + i)}.</span>
                    {opt}
                  </button>
                ))}
              </div>

              {!quizSubmitted ? (
                <button onClick={() => quizAnswer !== null && setQuizSubmitted(true)}
                  disabled={quizAnswer === null}
                  className="btn-primary w-full py-3">
                  Submit Answer
                </button>
              ) : (
                <div className={`p-4 rounded-xl ${quizAnswer === currentQuiz.correct ? 'bg-green-500/10 border border-green-500/30' : 'bg-red-500/10 border border-red-500/30'}`}>
                  <div className="flex items-center gap-2 mb-2">
                    {quizAnswer === currentQuiz.correct
                      ? <><CheckCircle className="w-5 h-5 text-green-400" /><span className="font-semibold text-green-400">Correct! Well done! 🎉</span></>
                      : <><X className="w-5 h-5 text-red-400" /><span className="font-semibold text-red-400">Not quite — keep learning!</span></>
                    }
                  </div>
                  <button onClick={() => { setShowQuiz(false); setQuizAnswer(null); setQuizSubmitted(false); }}
                    className="btn-primary w-full py-2.5 mt-2 text-sm">
                    Continue Learning
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
