import mongoose, { Document, Schema } from 'mongoose';

export interface ICourse extends Document {
  title: string;
  description: string;
  category: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  duration: number;
  thumbnail: string;
  tags: string[];
  lessons: mongoose.Types.ObjectId[];
  enrolledCount: number;
  rating: number;
  createdAt: Date;
}

const CourseSchema = new Schema<ICourse>({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
  duration: { type: Number, default: 0 },
  thumbnail: { type: String, default: '📚' },
  tags: [{ type: String }],
  lessons: [{ type: Schema.Types.ObjectId, ref: 'Lesson' }],
  enrolledCount: { type: Number, default: 0 },
  rating: { type: Number, default: 0, min: 0, max: 5 }
}, { timestamps: true });

export const Course = mongoose.model<ICourse>('Course', CourseSchema);
