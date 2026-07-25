import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/emotion-platform';
    await mongoose.connect(uri);
    console.log('✅ MongoDB connected successfully');
    
    // Seed initial data if needed
    await seedData();
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

async function seedData() {
  const { Course } = await import('../models/Course');
  const count = await Course.countDocuments();
  if (count === 0) {
    await Course.insertMany([
      {
        title: 'Introduction to Mathematics',
        description: 'Master algebra, geometry, and calculus fundamentals',
        category: 'Mathematics',
        level: 'beginner',
        duration: 240,
        thumbnail: '📐',
        tags: ['math', 'algebra', 'calculus'],
        lessons: [],
        enrolledCount: 1240,
        rating: 4.8
      },
      {
        title: 'Physics for Everyone',
        description: 'Understand the laws that govern our universe',
        category: 'Science',
        level: 'intermediate',
        duration: 300,
        thumbnail: '⚛️',
        tags: ['physics', 'science', 'mechanics'],
        lessons: [],
        enrolledCount: 890,
        rating: 4.6
      },
      {
        title: 'Web Development Basics',
        description: 'Build modern websites from scratch',
        category: 'Technology',
        level: 'beginner',
        duration: 480,
        thumbnail: '💻',
        tags: ['html', 'css', 'javascript'],
        lessons: [],
        enrolledCount: 2100,
        rating: 4.9
      },
      {
        title: 'Data Science Fundamentals',
        description: 'Learn data analysis, visualization and ML basics',
        category: 'Technology',
        level: 'intermediate',
        duration: 360,
        thumbnail: '📊',
        tags: ['data', 'python', 'ml'],
        lessons: [],
        enrolledCount: 1560,
        rating: 4.7
      },
      {
        title: 'Creative Writing',
        description: 'Develop your storytelling and writing skills',
        category: 'Arts',
        level: 'beginner',
        duration: 180,
        thumbnail: '✍️',
        tags: ['writing', 'creativity', 'storytelling'],
        lessons: [],
        enrolledCount: 720,
        rating: 4.5
      },
      {
        title: 'Advanced Algorithms',
        description: 'Deep dive into computer science algorithms',
        category: 'Technology',
        level: 'advanced',
        duration: 420,
        thumbnail: '🧮',
        tags: ['algorithms', 'cs', 'optimization'],
        lessons: [],
        enrolledCount: 430,
        rating: 4.8
      }
    ]);
    console.log('✅ Seed data created');
  }
}
