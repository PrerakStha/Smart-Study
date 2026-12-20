import mongoose from 'mongoose';
import { cleanJson } from '../utils/cleanJson.js';

const answerSchema = new mongoose.Schema(
  {
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
    selectedIndex: { type: Number, min: 0, max: 3, default: null }, // null = skipped
    isCorrect: { type: Boolean, required: true },
    topic: { type: String, required: true }, // copied from the question, for weak-topic stats
  },
  { _id: false }
);

const quizAttemptSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
    documentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Document', required: true },
    answers: { type: [answerSchema], default: [] },
    score: { type: Number, required: true }, // number correct
    total: { type: Number, required: true }, // number of questions
    percentage: { type: Number, required: true }, // 0-100
    timeTakenSeconds: { type: Number, default: 0 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

quizAttemptSchema.index({ userId: 1, createdAt: -1 });
quizAttemptSchema.index({ userId: 1, quizId: 1 });

quizAttemptSchema.set('toJSON', { transform: cleanJson });

export const QuizAttempt = mongoose.model('QuizAttempt', quizAttemptSchema);