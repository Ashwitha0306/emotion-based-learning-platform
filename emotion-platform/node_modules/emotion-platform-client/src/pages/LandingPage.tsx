import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import Navbar from '../components/layout/Navbar';
import { Brain, Zap, BarChart3, Shield, Star, ArrowRight, Play, Users, BookOpen, TrendingUp, Smile, Target, Lightbulb, Award } from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.6, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] } })
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } }
};

const features = [
  { icon: Brain, title: 'Real-time Emotion Detection', desc: 'Our AI analyzes your facial expressions every few seconds to understand how you feel about the content.', color: 'from-primary-500 to-primary-700' },
  { icon: Zap, title: 'Adaptive Content', desc: 'Content automatically adjusts — simpler when confused, advanced when focused, interactive when neutral.', color: 'from-accent-500 to-accent-700' },
  { icon: BarChart3, title: 'Learning Analytics', desc: 'Beautiful charts showing your emotion trends, study time, and performance over time.', color: 'from-emerald-500 to-emerald-700' },
  { icon: Shield, title: 'Privacy First', desc: 'All emotion detection happens locally. No images are stored or sent to external servers.', color: 'from-orange-500 to-orange-700' },
  { icon: Target, title: 'Personalized Path', desc: 'AI builds a unique learning journey based on your emotional engagement patterns.', color: 'from-rose-500 to-rose-700' },
  { icon: Award, title: 'Rewards System', desc: 'Earn badges and achievements based on your focus streaks and learning milestones.', color: 'from-yellow-500 to-yellow-700' },
];

const emotions = [
  { emoji: '😊', label: 'Happy', action: 'Earn Badge', color: 'border-yellow-500/40 bg-yellow-500/10' },
  { emoji: '🎯', label: 'Focused', action: 'Advanced Mode', color: 'border-green-500/40 bg-green-500/10' },
  { emoji: '😕', label: 'Confused', action: 'Simpler View', color: 'border-pink-500/40 bg-pink-500/10' },
  { emoji: '😐', label: 'Neutral', action: 'Quiz Popup', color: 'border-gray-500/40 bg-gray-500/10' },
  { emoji: '😠', label: 'Frustrated', action: 'AI Help', color: 'border-red-500/40 bg-red-500/10' },
  { emoji: '😲', label: 'Surprised', action: 'Explore More', color: 'border-orange-500/40 bg-orange-500/10' },
];

const steps = [
  { num: '01', title: 'Allow Camera', desc: 'Grant camera permission for the emotion detection to work privately on your device.', icon: '📷' },
  { num: '02', title: 'Start Learning', desc: 'Choose any course and begin your session. The AI silently monitors your engagement.', icon: '📚' },
  { num: '03', title: 'AI Adapts', desc: 'Content adjusts in real-time based on your emotional state for optimal learning.', icon: '🧠' },
  { num: '04', title: 'Track Progress', desc: 'View detailed analytics of your learning sessions, emotions, and improvements.', icon: '📊' },
];

const stats = [
  { value: '94%', label: 'Emotion Accuracy', icon: Smile },
  { value: '3.2x', label: 'Faster Learning', icon: TrendingUp },
  { value: '10K+', label: 'Active Students', icon: Users },
  { value: '200+', label: 'Courses Available', icon: BookOpen },
];

function SectionWrapper({ children, className = '' }: { children: React.ReactNode, className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div ref={ref} variants={stagger} initial="hidden" animate={inView ? 'visible' : 'hidden'} className={className}>
      {children}
    </motion.div>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative min-h-screen flex items-center pt-16 overflow-hidden">
        {/* Background orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-primary-600/20 blur-3xl animate-pulse-slow" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-accent-600/15 blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-primary-900/30 blur-3xl" />
          {/* Grid */}
          <div className="absolute inset-0" style={{
            backgroundImage: 'linear-gradient(rgba(99,102,241,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.05) 1px, transparent 1px)',
            backgroundSize: '50px 50px'
          }} />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">
          <div className="text-center max-w-5xl mx-auto">
            <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={0}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-500/10 border border-primary-500/30 text-primary-300 text-sm font-medium mb-8">
              <Sparkle className="w-3.5 h-3.5" />
              AI-Powered Adaptive Learning Platform
            </motion.div>

            <motion.h1 variants={fadeUp} initial="hidden" animate="visible" custom={1}
              className="font-display text-6xl md:text-7xl lg:text-8xl font-bold leading-none mb-8">
              <span className="text-white">Learn Smarter with</span>
              <br />
              <span className="gradient-text">Emotion Intelligence</span>
            </motion.h1>

            <motion.p variants={fadeUp} initial="hidden" animate="visible" custom={2}
              className="text-xl text-white/50 max-w-2xl mx-auto mb-12 leading-relaxed">
              Our AI watches your emotions in real-time and adapts course content to keep you in the perfect learning state — focused, engaged, and never overwhelmed.
            </motion.p>

            <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={3}
              className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/register" className="btn-primary text-lg px-8 py-4 flex items-center gap-2 group">
                Start Learning Free
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="/login" className="btn-secondary text-lg px-8 py-4 flex items-center gap-2">
                <Play className="w-4 h-4" />
                Watch Demo
              </Link>
            </motion.div>

            {/* Stats */}
            <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={4}
              className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-20">
              {stats.map((stat) => (
                <div key={stat.label} className="glass-card p-4 text-center">
                  <div className="text-3xl font-display font-bold gradient-text">{stat.value}</div>
                  <div className="text-sm text-white/50 mt-1">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* Floating emotion pills */}
        <div className="absolute left-8 top-1/3 hidden xl:flex flex-col gap-3">
          {['😊 Happy', '🎯 Focused', '😕 Confused'].map((item, i) => (
            <motion.div key={item}
              initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 1.5 + i * 0.2 }}
              className="glass px-3 py-1.5 text-sm text-white/70 animate-float"
              style={{ animationDelay: `${i * 2}s` }}>
              {item}
            </motion.div>
          ))}
        </div>

        <div className="absolute right-8 top-1/3 hidden xl:flex flex-col gap-3">
          {['😠 Angry', '😲 Surprised', '😐 Neutral'].map((item, i) => (
            <motion.div key={item}
              initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 1.8 + i * 0.2 }}
              className="glass px-3 py-1.5 text-sm text-white/70 animate-float"
              style={{ animationDelay: `${i * 2 + 1}s` }}>
              {item}
            </motion.div>
          ))}
        </div>
      </section>

      {/* Emotions Section */}
      <section className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionWrapper>
            <motion.div variants={fadeUp} className="text-center mb-16">
              <h2 className="section-title mb-4">Every Emotion, Perfectly Handled</h2>
              <p className="text-white/50 text-lg max-w-2xl mx-auto">We detect 8 distinct emotional states and have a tailored learning response for each one</p>
            </motion.div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {emotions.map((em, i) => (
                <motion.div key={em.label} variants={fadeUp} custom={i}
                  className={`glass-card-hover p-6 border ${em.color} flex flex-col gap-3`}>
                  <div className="text-4xl">{em.emoji}</div>
                  <div>
                    <div className="font-semibold text-white">{em.label}</div>
                    <div className="text-sm text-white/40 mt-1">Triggers:</div>
                    <div className="inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 rounded-full bg-white/10 text-xs font-medium text-white/70">
                      → {em.action}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </SectionWrapper>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionWrapper>
            <motion.div variants={fadeUp} className="text-center mb-16">
              <h2 className="section-title mb-4">Powerful Features</h2>
              <p className="text-white/50 text-lg max-w-2xl mx-auto">Built with cutting-edge technology to deliver the best adaptive learning experience</p>
            </motion.div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((f, i) => (
                <motion.div key={f.title} variants={fadeUp} custom={i} className="glass-card-hover p-6 group">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 shadow-glow group-hover:scale-110 transition-transform`}>
                    <f.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-display font-semibold text-lg text-white mb-2">{f.title}</h3>
                  <p className="text-white/50 leading-relaxed">{f.desc}</p>
                </motion.div>
              ))}
            </div>
          </SectionWrapper>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionWrapper>
            <motion.div variants={fadeUp} className="text-center mb-16">
              <h2 className="section-title mb-4">How It Works</h2>
              <p className="text-white/50 text-lg max-w-2xl mx-auto">Four simple steps to a completely personalized learning experience</p>
            </motion.div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
              {/* Connector line */}
              <div className="hidden lg:block absolute top-12 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-transparent via-primary-500/50 to-transparent" />
              {steps.map((step, i) => (
                <motion.div key={step.num} variants={fadeUp} custom={i} className="glass-card p-6 text-center relative">
                  <div className="text-4xl mb-4">{step.icon}</div>
                  <div className="text-xs font-mono text-primary-400 font-bold mb-2">{step.num}</div>
                  <h3 className="font-display font-semibold text-lg text-white mb-2">{step.title}</h3>
                  <p className="text-white/50 text-sm">{step.desc}</p>
                </motion.div>
              ))}
            </div>
          </SectionWrapper>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 relative">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <SectionWrapper>
            <motion.div variants={fadeUp} className="glass-card p-12 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-primary-600/20 to-accent-600/20" />
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-1 bg-gradient-to-r from-transparent via-primary-500 to-transparent" />
              <div className="relative z-10">
                <div className="text-6xl mb-6">🚀</div>
                <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-4">
                  Ready to Learn Smarter?
                </h2>
                <p className="text-white/50 text-lg mb-8 max-w-xl mx-auto">
                  Join thousands of students who are already learning with emotional intelligence. It's free to get started.
                </p>
                <div className="flex flex-col sm:flex-row justify-center gap-4">
                  <Link to="/register" className="btn-primary text-lg px-10 py-4 flex items-center justify-center gap-2 group">
                    Create Free Account
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                  <Link to="/login" className="btn-secondary text-lg px-10 py-4">
                    Sign In
                  </Link>
                </div>
              </div>
            </motion.div>
          </SectionWrapper>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                <Brain className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-bold gradient-text">EduSense</span>
            </div>
            <p className="text-white/30 text-sm">
              © 2024 EduSense. Smart Emotion-Based Learning Platform.
            </p>
            <div className="flex items-center gap-2 text-sm text-white/40">
              <Star className="w-3.5 h-3.5 text-yellow-400" />
              <span>Built with AI + React + FastAPI</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Sparkle({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 2L14.09 8.26L21 9L15.73 13.74L17.45 21L12 17.77L6.55 21L8.27 13.74L3 9L9.91 8.26L12 2Z" fill="currentColor" />
    </svg>
  );
}
