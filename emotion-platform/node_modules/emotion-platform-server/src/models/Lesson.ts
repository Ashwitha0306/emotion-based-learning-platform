import mongoose, { Document, Schema } from 'mongoose';

export interface ILesson extends Document {
  courseId: mongoose.Types.ObjectId;
  title: string;
  content: string;
  simpleContent: string;
  advancedContent: string;
  hints: string[];
  examples: string[];
  quiz: {
    question: string;
    options: string[];
    correct: number;
  }[];
  order: number;
  duration: number;
}

const LessonSchema = new Schema<ILesson>({
  courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
  title: { type: String, required: true },
  content: { type: String, required: true },
  simpleContent: { type: String, default: '' },
  advancedContent: { type: String, default: '' },
  hints: [{ type: String }],
  examples: [{ type: String }],
  quiz: [{
    question: String,
    options: [String],
    correct: Number
  }],
  order: { type: Number, default: 0 },
  duration: { type: Number, default: 15 }
}, { timestamps: true });

export const Lesson = mongoose.model<ILesson>('Lesson', LessonSchema);
