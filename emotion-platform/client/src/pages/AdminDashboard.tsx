import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid } from 'recharts';
import Navbar from '../components/layout/Navbar';
import api from '../lib/api';
import { Users, BookOpen, Brain, BarChart3, TrendingUp, Activity, Shield, Calendar } from 'lucide-react';
import { EMOTION_CONFIG } from '../types';

const EMOTION_COLORS: Record<string, string> = {
  happy: '#facc15', sad: '#60a5fa', neutral: '#9ca3af',
  angry: '#f87171', surprise: '#fb923c', fear: '#c084fc',
  confused: '#f472b6', focused: '#4ade80'
};

export default function AdminDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'courses'>('overview');

  useEffect(() => {
    api.get('/dashboard/admin')
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-24 flex items-center justify-center">
        <div className="w-12 h-12 border-2 border-accent-500 border-t-transparent rounded-full animate-spin" />
      </div>
    </div>
  );

  const emotionPieData = data ? Object.entries(data.emotionCounts || {}).map(([name, value]) => ({
    name, value, color: EMOTION_COLORS[name] || '#6366f1'
  })) : [];

  const adminStats = [
    { label: 'Total Students', value: data?.stats?.totalUsers ?? 0, icon: Users, color: 'from-blue-500 to-blue-700' },
    { label: 'Courses', value: data?.stats?.totalCourses ?? 0, icon: BookOpen, color: 'from-purple-500 to-purple-700' },
    { label: 'Sessions', value: data?.stats?.totalSessions ?? 0, icon: Activity, color: 'from-green-500 to-green-700' },
    { label: 'Emotion Logs', value: data?.stats?.totalEmotionLogs ?? 0, icon: Brain, color: 'from-orange-500 to-orange-700' },
  ];

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Header */}
          <div className="py-8 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-accent-500 to-primary-500 flex items-center justify-center shadow-glow">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-display text-3xl font-bold gradient-text">Admin Dashboard</h1>
              <p className="text-white/40 mt-0.5">Platform overview and management</p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {adminStats.map((s, i) => (
              <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                className="stat-card">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center`}>
                  <s.icon className="w-5 h-5 text-white" />
                </div>
                <div className="text-3xl font-display font-bold text-white">{s.value.toLocaleString()}</div>
                <div className="text-sm text-white/40">{s.label}</div>
              </motion.div>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-6">
            {(['overview', 'users', 'courses'] as const).map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all capitalize ${
                  activeTab === tab
                    ? 'bg-primary-500/20 border border-primary-500/40 text-primary-300'
                    : 'bg-white/5 border border-white/10 text-white/50 hover:text-white'
                }`}>{tab}</button>
            ))}
          </div>

          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid lg:grid-cols-2 gap-6">
                {/* User Growth */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="font-display font-semibold text-lg text-white">User Growth</h2>
                      <p className="text-white/40 text-sm">New students per day</p>
                    </div>
                    <TrendingUp className="w-5 h-5 text-green-400" />
                  </div>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={data?.userGrowth ?? []}>
                      <XAxis dataKey="day" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ background: 'rgba(15,15,26,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: 'white' }} />
                      <Bar dataKey="users" fill="url(#barGrad)" radius={[6, 6, 0, 0]} />
                      <defs>
                        <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#6366f1" />
                          <stop offset="100%" stopColor="#a855f7" />
                        </linearGradient>
                      </defs>
                    </BarChart>
                  </ResponsiveContainer>
                </motion.div>

                {/* Emotion Distribution */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="font-display font-semibold text-lg text-white">Platform Emotions</h2>
                      <p className="text-white/40 text-sm">All student sessions</p>
                    </div>
                    <Brain className="w-5 h-5 text-accent-400" />
                  </div>
                  {emotionPieData.length > 0 ? (
                    <>
                      <ResponsiveContainer width="100%" height={160}>
                        <PieChart>
                          <Pie data={emotionPieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                            {emotionPieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                          </Pie>
                          <Tooltip contentStyle={{ background: 'rgba(15,15,26,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: 'white' }} />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="grid grid-cols-4 gap-2 mt-2">
                        {emotionPieData.map(e => (
                          <div key={e.name} className="flex flex-col items-center text-center">
                            <div className="text-lg">{EMOTION_CONFIG[e.name]?.emoji ?? '❓'}</div>
                            <div className="text-xs text-white/40 capitalize">{e.name}</div>
                            <div className="text-xs font-bold" style={{ color: e.color }}>{String(e.value)}</div>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center justify-center h-48 text-white/30">No emotion data yet</div>
                  )}
                </motion.div>
              </div>

              {/* Top Courses */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-6">
                <h2 className="font-display font-semibold text-lg text-white mb-6 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-primary-400" />
                  Course Popularity
                </h2>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={(data?.courses ?? []).slice(0, 6).map((c: any) => ({ name: c.title.slice(0, 12) + '...', enrolled: c.enrolledCount }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: 'rgba(15,15,26,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: 'white' }} />
                    <Bar dataKey="enrolled" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </motion.div>
            </div>
          )}

          {activeTab === 'users' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card overflow-hidden">
              <div className="p-6 border-b border-white/5">
                <h2 className="font-display font-semibold text-lg text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary-400" />
                  Recent Students ({data?.stats?.totalUsers ?? 0} total)
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/5">
                      {['Student', 'Email', 'Joined', 'Role'].map(h => (
                        <th key={h} className="text-left px-6 py-4 text-xs font-semibold text-white/40 uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(data?.recentUsers ?? []).map((u: any) => (
                      <tr key={u._id} className="border-b border-white/5 hover:bg-white/3 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-sm font-bold">
                              {u.name[0].toUpperCase()}
                            </div>
                            <span className="text-sm font-medium text-white">{u.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-white/50">{u.email}</td>
                        <td className="px-6 py-4 text-sm text-white/50">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`badge border ${u.role === 'admin' ? 'text-accent-400 bg-accent-500/10 border-accent-500/30' : 'text-primary-400 bg-primary-500/10 border-primary-500/30'}`}>
                            {u.role}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeTab === 'courses' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card overflow-hidden">
              <div className="p-6 border-b border-white/5">
                <h2 className="font-display font-semibold text-lg text-white flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-primary-400" />
                  All Courses ({data?.stats?.totalCourses ?? 0})
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/5">
                      {['Course', 'Category', 'Level', 'Enrolled', 'Rating'].map(h => (
                        <th key={h} className="text-left px-6 py-4 text-xs font-semibold text-white/40 uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(data?.courses ?? []).map((c: any) => (
                      <tr key={c._id} className="border-b border-white/5 hover:bg-white/3 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <span className="text-xl">{c.thumbnail}</span>
                            <span className="text-sm font-medium text-white">{c.title}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-white/50">{c.category}</td>
                        <td className="px-6 py-4">
                          <span className={`badge border ${
                            c.level === 'beginner' ? 'text-green-400 bg-green-500/10 border-green-500/30' :
                            c.level === 'intermediate' ? 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30' :
                            'text-red-400 bg-red-500/10 border-red-500/30'
                          }`}>{c.level}</span>
                        </td>
                        <td className="px-6 py-4 text-sm text-white/70 font-medium">{c.enrolledCount.toLocaleString()}</td>
                        <td className="px-6 py-4 text-sm text-yellow-400">⭐ {c.rating}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
