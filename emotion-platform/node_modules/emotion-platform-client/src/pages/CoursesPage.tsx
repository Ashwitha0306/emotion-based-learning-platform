import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from '../components/layout/Navbar';
import api from '../lib/api';
import { Course } from '../types';
import { Search, BookOpen, Star, Users, Clock, Play, Filter } from 'lucide-react';

const CATEGORIES = ['All', 'Mathematics', 'Science', 'Technology', 'Arts', 'Language'];
const LEVELS = ['All', 'beginner', 'intermediate', 'advanced'];

const LEVEL_COLORS: Record<string, string> = {
  beginner: 'text-green-400 bg-green-400/10 border-green-400/30',
  intermediate: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30',
  advanced: 'text-red-400 bg-red-400/10 border-red-400/30',
};

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [filtered, setFiltered] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [level, setLevel] = useState('All');
  const [enrolling, setEnrolling] = useState<string | null>(null);
  const [enrolled, setEnrolled] = useState<Set<string>>(new Set());

  useEffect(() => {
    api.get('/courses').then(r => {
      setCourses(r.data.courses);
      setFiltered(r.data.courses);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let result = courses;
    if (search) result = result.filter(c => c.title.toLowerCase().includes(search.toLowerCase()) || c.description.toLowerCase().includes(search.toLowerCase()));
    if (category !== 'All') result = result.filter(c => c.category === category);
    if (level !== 'All') result = result.filter(c => c.level === level);
    setFiltered(result);
  }, [search, category, level, courses]);

  const handleEnroll = async (courseId: string) => {
    setEnrolling(courseId);
    try {
      await api.post(`/users/enroll/${courseId}`);
      setEnrolled(prev => new Set([...prev, courseId]));
    } catch (e) { console.error(e); }
    finally { setEnrolling(null); }
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Header */}
          <div className="py-8">
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className="font-display text-4xl font-bold gradient-text mb-2">
              Explore Courses
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              className="text-white/40">
              {filtered.length} courses — all with AI emotion-adaptive learning
            </motion.p>
          </div>

          {/* Filters */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="glass p-4 rounded-2xl mb-8 flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search courses..."
                className="input-field pl-10" />
            </div>
            <div className="flex gap-2 flex-wrap">
              <div className="flex gap-1 flex-wrap">
                {CATEGORIES.map(c => (
                  <button key={c} onClick={() => setCategory(c)}
                    className={`px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                      category === c ? 'bg-primary-500/20 border border-primary-500/40 text-primary-300' : 'bg-white/5 border border-white/10 text-white/50 hover:text-white'
                    }`}>{c}</button>
                ))}
              </div>
              <div className="flex gap-1 flex-wrap">
                {LEVELS.map(l => (
                  <button key={l} onClick={() => setLevel(l)}
                    className={`px-3 py-2 rounded-xl text-xs font-medium transition-all capitalize ${
                      level === l ? 'bg-accent-500/20 border border-accent-500/40 text-accent-300' : 'bg-white/5 border border-white/10 text-white/50 hover:text-white'
                    }`}>{l}</button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Course grid */}
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="glass-card p-6 h-64 shimmer" />
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((course, i) => (
                <motion.div key={course._id}
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                  className="glass-card-hover p-6 flex flex-col">
                  <div className="flex items-start justify-between mb-4">
                    <div className="text-4xl">{course.thumbnail}</div>
                    <span className={`badge border ${LEVEL_COLORS[course.level]}`}>{course.level}</span>
                  </div>

                  <h3 className="font-display font-semibold text-lg text-white mb-2">{course.title}</h3>
                  <p className="text-white/50 text-sm leading-relaxed mb-4 flex-1">{course.description}</p>

                  <div className="flex flex-wrap gap-1 mb-4">
                    {course.tags.slice(0, 3).map(tag => (
                      <span key={tag} className="badge bg-white/5 text-white/40 border-white/10">#{tag}</span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-xs text-white/40 mb-4">
                    <span className="flex items-center gap-1"><Users className="w-3 h-3" />{course.enrolledCount.toLocaleString()}</span>
                    <span className="flex items-center gap-1"><Star className="w-3 h-3 text-yellow-400" />{course.rating}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{Math.round(course.duration / 60)}h</span>
                  </div>

                  <div className="flex gap-2">
                    {enrolled.has(course._id) ? (
                      <Link to={`/learn/${course._id}`} className="btn-primary flex-1 text-sm py-2.5 flex items-center justify-center gap-2">
                        <Play className="w-3.5 h-3.5" /> Continue
                      </Link>
                    ) : (
                      <>
                        <button onClick={() => handleEnroll(course._id)} disabled={enrolling === course._id}
                          className="btn-secondary flex-1 text-sm py-2.5">
                          {enrolling === course._id ? 'Enrolling...' : 'Enroll'}
                        </button>
                        <Link to={`/learn/${course._id}`} className="btn-primary flex-1 text-sm py-2.5 flex items-center justify-center gap-2">
                          <Play className="w-3.5 h-3.5" /> Start
                        </Link>
                      </>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {!loading && filtered.length === 0 && (
            <div className="text-center py-20 text-white/30">
              <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-30" />
              <p className="text-lg font-medium">No courses found</p>
              <p className="text-sm mt-1">Try different filters or search terms</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
