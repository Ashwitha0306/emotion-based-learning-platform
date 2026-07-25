import mongoose, { Document, Schema } from 'mongoose';

export interface IEmotionLog extends Document {
  userId: mongoose.Types.ObjectId;
  sessionId: mongoose.Types.ObjectId;
  emotion: string;
  confidence: number;
  courseId?: mongoose.Types.ObjectId;
  lessonId?: mongoose.Types.ObjectId;
  timestamp: Date;
}

const EmotionLogSchema = new Schema<IEmotionLog>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  sessionId: { type: Schema.Types.ObjectId, ref: 'Session', required: true },
  emotion: {
    type: String,
    enum: ['happy', 'sad', 'neutral', 'angry', 'surprise', 'fear', 'confused', 'focused'],
    required: true
  },
  confidence: { type: Number, required: true, min: 0, max: 100 },
  courseId: { type: Schema.Types.ObjectId, ref: 'Course' },
  lessonId: { type: Schema.Types.ObjectId, ref: 'Lesson' },
  timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

// Index for efficient queries
EmotionLogSchema.index({ userId: 1, timestamp: -1 });
EmotionLogSchema.index({ sessionId: 1 });

export const EmotionLog = mongoose.model<IEmotionLog>('EmotionLog', EmotionLogSchema);
