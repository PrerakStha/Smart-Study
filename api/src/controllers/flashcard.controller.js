import mongoose from 'mongoose';
import { Document } from '../models/Document.js';
import { Flashcard } from '../models/Flashcard.js';
import { FlashcardProgress } from '../models/FlashcardProgress.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const STATUSES = ['mastered', 'learning'];

// Counts for the badges on the flashcards page
async function getCounts(userId, documentId) {
  const [total, mastered, learning] = await Promise.all([
    Flashcard.countDocuments({ documentId }),
    FlashcardProgress.countDocuments({ userId, documentId, status: 'mastered' }),
    FlashcardProgress.countDocuments({ userId, documentId, status: 'learning' }),
  ]);
  return { total, mastered, learning, unreviewed: total - mastered - learning };
}

// GET /api/flashcards/:documentId
// The whole deck for one document, with this user's status on each card
export const getFlashcardDeck = asyncHandler(async (req, res) => {
  const { documentId } = req.params;
  if (!mongoose.isValidObjectId(documentId)) throw new ApiError(404, 'Document not found');

  // Filtering by userId means other users' documents look like they don't exist
  const document = await Document.findOne({ _id: documentId, userId: req.user._id });
  if (!document) throw new ApiError(404, 'Document not found');

  const [cards, progress, counts] = await Promise.all([
    Flashcard.find({ documentId }).sort({ _id: 1 }),
    FlashcardProgress.find({ userId: req.user._id, documentId }),
    getCounts(req.user._id, document._id),
  ]);
  const statusByCard = new Map(progress.map((p) => [String(p.flashcardId), p.status]));

  res.json({
    success: true,
    data: {
      document: { id: String(document._id), fileName: document.fileName },
      cards: cards.map((c) => ({
        id: String(c._id),
        front: c.front,
        back: c.back,
        status: statusByCard.get(String(c._id)) ?? 'new',
      })),
      counts,
    },
  });
});

// PUT /api/flashcards/:flashcardId/progress   body: { "status": "mastered" | "learning" }
// Saves "Got it" or "Still learning" for one card, and returns the new counts
export const setFlashcardProgress = asyncHandler(async (req, res) => {
  const { flashcardId } = req.params;
  const status = req.body?.status;

  if (!mongoose.isValidObjectId(flashcardId)) throw new ApiError(404, 'Flashcard not found');
  if (!STATUSES.includes(status)) throw new ApiError(400, "Status must be 'mastered' or 'learning'");

  const card = await Flashcard.findById(flashcardId);
  if (!card) throw new ApiError(404, 'Flashcard not found');

  // The card must belong to one of this user's documents
  const owned = await Document.exists({ _id: card.documentId, userId: req.user._id });
  if (!owned) throw new ApiError(404, 'Flashcard not found');

  await FlashcardProgress.findOneAndUpdate(
    { userId: req.user._id, flashcardId: card._id },
    { $set: { status, documentId: card.documentId } },
    { upsert: true, setDefaultsOnInsert: true }
  );

  const counts = await getCounts(req.user._id, card.documentId);
  res.json({ success: true, data: { flashcardId: String(card._id), status, counts } });
});