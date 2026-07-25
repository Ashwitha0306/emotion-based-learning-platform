import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import Navbar from '../components/layout/Navbar';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';
import { DashboardData, EMOTION_CONFIG } from '../types';
import { BookOpen, Clock, Flame, Trophy, Play, TrendingUp, Brain, Star } from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.5, delay: i * 0.08 } })
};

const EMOTION_COLORS: Record<string, string> = {
  happy: '#facc15', sad: '#60a5fa', neutral: '#9ca3af',
  angry: '#f87171', surprise: '#fb923c', fear: '#c084fc',
  confused: '#f472b6', focused: '#4ade80'
};

export default function StudentDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/student')
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-24 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-white/40">Loading your dashboard...</p>
        </div>
      </div>
    </div>
  );

  const emotionPieData = data ? Object.entries(data.emotionCounts).map(([name, value]) => ({
    name, value, color: EMOTION_COLORS[name] || '#6366f1'
  })) : [];

  const stats = [
    { label: 'Study Hours', value: data?.user.totalStudyHours ?? 0, icon: Clock, color: 'from-blue-500 to-blue-700', suffix: 'h' },
    { label: 'Courses Enrolled', value: data?.user.enrolledCount ?? 0, icon: BookOpen, color: 'from-purple-500 to-purple-700' },
    { label: 'Day Streak', value: data?.user.streakDays ?? 0, icon: Flame, color: 'from-orange-500 to-orange-700' },
    { label: 'Avg Focus Score', value: Math.round((data?.emotionCounts?.focused ?? 0) / Math.max(Object.values(data?.emotionCounts ?? {}).reduce((a, b) => a + b, 0), 1) * 100), icon: Trophy, color: 'from-yellow-500 to-yellow-700', suffix: '%' },
  ];

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Header */}
          <motion.div variants={fadeUp} initial="hidden" animate="visible" className="py-8">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-2xl font-bold shadow-glow">
                {user?.name[0].toUpperCase()}
              </div>
              <div>
                <h1 className="font-display text-3xl font-bold text-white">
                  Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0]}</span>! 👋
                </h1>
                <p className="text-white/40 mt-1">Here's your learning overview for today</p>
              </div>
            </div>
          </motion.div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {stats.map((s, i) => (
              <motion.div key={s.label} variants={fadeUp} initial="hidden" animate="visible" custom={i} className="stat-card">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center`}>
                  <s.icon className="w-5 h-5 text-white" />
                </div>
                <div className="text-3xl font-display font-bold text-white">
                  {s.value}{s.suffix || ''}
                </div>
                <div className="text-sm text-white/40">{s.label}</div>
              </motion.div>
            ))}
          </div>

          <div className="grid lg:grid-cols-3 gap-6 mb-8">
            {/* Study Time Chart */}
            <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={4} className="glass-card p-6 lg:col-span-2">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="font-display font-semibold text-lg text-white">Study Time</h2>
                  <p className="text-white/40 text-sm">Last 7 days (hours)</p>
                </div>
                <TrendingUp className="w-5 h-5 text-primary-400" />
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={data?.studyChart ?? []}>
                  <defs>
                    <linearGradient id="studyGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: 'rgba(15,15,26,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: 'white' }}
                    formatter={(v: any) => [`${v}h`, 'Study Time']}
                  />
                  <Area type="monotone" dataKey="hours" stroke="#6366f1" strokeWidth={2} fill="url(#studyGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Emotion Pie */}
            <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={5} className="glass-card p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="font-display font-semibold text-lg text-white">Emotions</h2>
                  <p className="text-white/40 text-sm">Last 7 days</p>
                </div>
                <Brain className="w-5 h-5 text-accent-400" />
              </div>
              {emotionPieData.length > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height={140}>
                    <PieChart>
                      <Pie data={emotionPieData} cx="50%" cy="50%" innerRadius={40} outerRadius={60} paddingAngle={3} dataKey="value">
                        {emotionPieData.map((entry, i) => (
                          <Cell key={i} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ background: 'rgba(15,15,26,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: 'white' }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="grid grid-cols-2 gap-1 mt-2">
                    {emotionPieData.slice(0, 6).map(e => (
                      <div key={e.name} className="flex items-center gap-1.5 text-xs text-white/50">
                        <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: e.color }} />
                        {EMOTION_CONFIG[e.name]?.label ?? e.name}
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-40 text-white/30">
                  <Brain className="w-10 h-10 mb-2 opacity-30" />
                  <p className="text-sm">No emotion data yet</p>
                  <p className="text-xs mt-1">Start a learning session!</p>
                </div>
              )}
            </motion.div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Course Progress */}
            <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={6} className="glass-card p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display font-semibold text-lg text-white">My Courses</h2>
                <Link to="/courses" className="text-sm text-primary-400 hover:text-primary-300 transition-colors">Browse more →</Link>
              </div>
              {(data?.courseProgress?.length ?? 0) > 0 ? (
                <div className="space-y-4">
                  {data!.courseProgress.map((cp) => (
                    <div key={cp.course._id} className="flex items-center gap-4">
                      <div className="text-2xl">{cp.course.thumbnail}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-sm font-medium text-white truncate">{cp.course.title}</p>
                          <span className="text-xs text-white/40 ml-2">{cp.progress}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                          <div className="h-full rounded-full bg-gradient-to-r from-primary-500 to-accent-500 transition-all duration-700"
                            style={{ width: `${cp.progress}%` }} />
                        </div>
                      </div>
                      <Link to={`/learn/${cp.course._id}`} className="w-8 h-8 rounded-lg bg-primary-500/20 border border-primary-500/30 flex items-center justify-center hover:bg-primary-500/30 transition-all flex-shrink-0">
                        <Play className="w-3.5 h-3.5 text-primary-400" />
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-white/30">
                  <BookOpen className="w-10 h-10 mb-3 opacity-30" />
                  <p className="text-sm">No courses enrolled yet</p>
                  <Link to="/courses" className="mt-3 btn-primary text-sm py-2 px-4">Explore Courses</Link>
                </div>
              )}
            </motion.div>

            {/* Recommended */}
            <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={7} className="glass-card p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display font-semibold text-lg text-white">Recommended</h2>
                <Star className="w-5 h-5 text-yellow-400" />
              </div>
              <div className="space-y-3">
                {(data?.recommendedCourses ?? []).slice(0, 4).map((course) => (
                  <div key={course._id} className="flex items-center gap-3 p-3 rounded-xl bg-white/3 hover:bg-white/6 border border-white/5 hover:border-white/10 transition-all group">
                    <div className="text-2xl">{course.thumbnail}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate group-hover:text-primary-300 transition-colors">{course.title}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className={`badge text-xs ${
                          course.level === 'beginner' ? 'bg-green-500/20 text-green-400' :
                          course.level === 'intermediate' ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-red-500/20 text-red-400'
                        }`}>{course.level}</span>
                        <span className="text-xs text-white/30">⭐ {course.rating}</span>
                      </div>
                    </div>
                    <Link to={`/learn/${course._id}`} className="btn-primary text-xs py-1.5 px-3 whitespace-nowrap">
                      Start
                    </Link>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
