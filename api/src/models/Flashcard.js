import mongoose from 'mongoose';
import { cleanJson } from '../utils/cleanJson.js';

const flashcardSchema = new mongoose.Schema({
  documentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Document', required: true, index: true },
  front: { type: String, required: true },
  back: { type: String, required: true },
});

flashcardSchema.set('toJSON', { transform: cleanJson });

export const Flashcard = mongoose.model('Flashcard', flashcardSchema);