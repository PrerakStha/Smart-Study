import mongoose from 'mongoose';
import { cleanJson } from '../utils/cleanJson.js';

const questionSchema = new mongoose.Schema({
  quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true, index: true },
  questionText: { type: String, required: true },
  options: {
    type: [String],
    validate: { validator: (v) => v.length === 4, message: 'A question needs exactly 4 options' },
  },
  correctIndex: { type: Number, required: true, min: 0, max: 3 }, // index into options
  explanation: { type: String, required: true },
  topic: { type: String, required: true, trim: true }, // used for weak-topic analytics (FR18)
});

questionSchema.set('toJSON', { transform: cleanJson });

export const Question = mongoose.model('Question', questionSchema);