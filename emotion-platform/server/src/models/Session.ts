import mongoose, { Document, Schema } from 'mongoose';

export interface ISession extends Document {
  userId: mongoose.Types.ObjectId;
  courseId: mongoose.Types.ObjectId;
  startTime: Date;
  endTime?: Date;
  duration: number;
  emotionSummary: Record<string, number>;
  dominantEmotion: string;
  isActive: boolean;
  progress: number;
}

const SessionSchema = new Schema<ISession>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
  startTime: { type: Date, default: Date.now },
  endTime: { type: Date },
  duration: { type: Number, default: 0 },
  emotionSummary: { type: Map, of: Number, default: {} },
  dominantEmotion: { type: String, default: 'neutral' },
  isActive: { type: Boolean, default: true },
  progress: { type: Number, default: 0, min: 0, max: 100 }
}, { timestamps: true });

SessionSchema.index({ userId: 1, isActive: 1 });

export const Session = mongoose.model<ISession>('Session', SessionSchema);
