import mongoose from 'mongoose';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { Document } from '../models/Document.js';
import { FlashcardProgress } from '../models/FlashcardProgress.js';
import { QuizAttempt } from '../models/QuizAttempt.js';
import { computeStreak } from '../utils/streak.js';

// GET /api/progress/streak
export const getStudyStreak = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [attempts, reviews] = await Promise.all([
    QuizAttempt.find({ userId }).select('createdAt'),
    FlashcardProgress.find({ userId }).select('reviewedAt'),
  ]);

  const dates = [...attempts.map((a) => a.createdAt), ...reviews.map((r) => r.reviewedAt)].filter(Boolean);

  res.json({ success: true, data: { streak: computeStreak(dates) } });
});

// DELETE /api/progress/flashcards/:documentId
// Clears "Got it" / "Still learning" for one document, so the deck starts fresh
export const resetFlashcardProgress = asyncHandler(async (req, res) => {
  const { documentId } = req.params;
  if (!mongoose.isValidObjectId(documentId)) throw new ApiError(404, 'Document not found');

  const owned = await Document.exists({ _id: documentId, userId: req.user._id });
  if (!owned) throw new ApiError(404, 'Document not found');

  const result = await FlashcardProgress.deleteMany({ userId: req.user._id, documentId });

  res.json({ success: true, message: 'Flashcard progress reset', data: { cleared: result.deletedCount } });
});