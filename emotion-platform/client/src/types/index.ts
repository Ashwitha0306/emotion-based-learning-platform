export interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  totalStudyHours?: number;
  streakDays?: number;
  enrolledCount?: number;
}

export interface Course {
  _id: string;
  title: string;
  description: string;
  category: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  duration: number;
  thumbnail: string;
  tags: string[];
  enrolledCount: number;
  rating: number;
}

export interface EmotionResult {
  emotion: string;
  confidence: number;
  all_scores?: Record<string, number>;
  method?: string;
}

export interface EmotionLog {
  _id: string;
  emotion: string;
  confidence: number;
  timestamp: string;
  courseId?: { title: string };
}

export interface Session {
  _id: string;
  courseId: { title: string; thumbnail: string; category: string } | string;
  startTime: string;
  endTime?: string;
  duration: number;
  dominantEmotion: string;
  progress: number;
  isActive: boolean;
}

export interface DashboardData {
  user: User;
  emotionCounts: Record<string, number>;
  studyChart: { day: string; minutes: number; hours: number }[];
  recentSessions: Session[];
  recommendedCourses: Course[];
  courseProgress: { course: Partial<Course>; progress: number; sessionsCount: number }[];
}

export interface AdaptiveSuggestion {
  type: string;
  message: string;
  actions: string[];
  contentMode: 'simple' | 'advanced' | 'normal' | 'interactive' | 'help';
}

export const EMOTION_CONFIG: Record<string, { emoji: string; color: string; bg: string; label: string }> = {
  happy:    { emoji: '😊', color: 'text-yellow-400', bg: 'bg-yellow-400/10 border-yellow-400/30', label: 'Happy' },
  sad:      { emoji: '😢', color: 'text-blue-400',   bg: 'bg-blue-400/10 border-blue-400/30',    label: 'Sad' },
  neutral:  { emoji: '😐', color: 'text-gray-400',   bg: 'bg-gray-400/10 border-gray-400/30',    label: 'Neutral' },
  angry:    { emoji: '😠', color: 'text-red-400',    bg: 'bg-red-400/10 border-red-400/30',      label: 'Angry' },
  surprise: { emoji: '😲', color: 'text-orange-400', bg: 'bg-orange-400/10 border-orange-400/30',label: 'Surprised' },
  fear:     { emoji: '😰', color: 'text-purple-400', bg: 'bg-purple-400/10 border-purple-400/30',label: 'Fearful' },
  confused: { emoji: '😕', color: 'text-pink-400',   bg: 'bg-pink-400/10 border-pink-400/30',    label: 'Confused' },
  focused:  { emoji: '🎯', color: 'text-green-400',  bg: 'bg-green-400/10 border-green-400/30',  label: 'Focused' },
};
