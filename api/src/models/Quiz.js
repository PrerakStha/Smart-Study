import mongoose from 'mongoose';
import { cleanJson } from '../utils/cleanJson.js';

const quizSchema = new mongoose.Schema(
  {
    documentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Document', required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    timeLimit: { type: Number, default: null }, // minutes; null = untimed (FR14)
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

quizSchema.set('toJSON', { transform: cleanJson });

export const Quiz = mongoose.model('Quiz', quizSchema);