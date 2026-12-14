import mongoose from 'mongoose';

// One row per user per flashcard: mastered, or still learning.
// A card with no row yet is "new" (not reviewed).
const flashcardProgressSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    documentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Document', required: true },
    flashcardId: { type: mongoose.Schema.Types.ObjectId, ref: 'Flashcard', required: true },
    status: { type: String, enum: ['mastered', 'learning'], required: true },
  },
  { timestamps: { createdAt: false, updatedAt: 'reviewedAt' } }
);

// A user has only one progress row per card
flashcardProgressSchema.index({ userId: 1, flashcardId: 1 }, { unique: true });
// Fast counts for one user and one document
flashcardProgressSchema.index({ userId: 1, documentId: 1 });

export const FlashcardProgress = mongoose.model('FlashcardProgress', flashcardProgressSchema);