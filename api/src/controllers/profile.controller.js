import bcrypt from 'bcryptjs'; // must match the import in auth.controller.js
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { User } from '../models/User.js';
import { Document } from '../models/Document.js';
import { Flashcard } from '../models/Flashcard.js';
import { FlashcardProgress } from '../models/FlashcardProgress.js';
import { Quiz } from '../models/Quiz.js';
import { Question } from '../models/Question.js';
import { QuizAttempt } from '../models/QuizAttempt.js';
import { Summary } from '../models/Summary.js';
import { getQuizStats } from '../services/quizAttempt.service.js';
import { removeFile } from '../services/storage/index.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// A wrong password is a 400, not a 401, because the frontend logs the user out on any 401.
async function checkPassword(userId, password, field = 'currentPassword') {
  if (!password) {
    throw new ApiError(400, 'Current password is required', [
      { field, message: 'Current password is required' },
    ]);
  }
  const user = await User.findById(userId).select('+passwordHash');
  if (!(await bcrypt.compare(password, user.passwordHash))) {
    throw new ApiError(400, 'Current password is incorrect', [
      { field, message: 'Current password is incorrect' },
    ]);
  }
  return user;
}

// GET /api/profile/stats
export const getProfileStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [documents, readyDocuments, cardTotals, mastered, learning, quiz] = await Promise.all([
    Document.countDocuments({ userId }),
    Document.countDocuments({ userId, status: 'ready' }),
    Document.aggregate([
      { $match: { userId, status: 'ready' } },
      { $group: { _id: null, flashcards: { $sum: '$flashcardCount' } } },
    ]),
    FlashcardProgress.countDocuments({ userId, status: 'mastered' }),
    FlashcardProgress.countDocuments({ userId, status: 'learning' }),
    getQuizStats(userId),
  ]);

  const totalFlashcards = cardTotals[0]?.flashcards || 0;

  res.json({
    success: true,
    data: {
      stats: {
        memberSince: req.user.createdAt ?? null,
        documents,
        readyDocuments,
        quizzesTaken: quiz.totalAttempts,
        averageScore: quiz.averageScore,
        bestScore: quiz.bestScore,
        flashcards: {
          total: totalFlashcards,
          mastered,
          learning,
          percentMastered: totalFlashcards ? Math.round((mastered / totalFlashcards) * 100) : 0,
        },
        weakTopics: quiz.weakTopics,
      },
    },
  });
});

// PUT /api/profile/email   body: { email, currentPassword }
export const changeEmail = asyncHandler(async (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();

  if (!EMAIL_RE.test(email)) {
    throw new ApiError(400, 'Enter a valid email address', [
      { field: 'email', message: 'Enter a valid email address' },
    ]);
  }

  const user = await checkPassword(req.user._id, req.body?.currentPassword);

  if (email === user.email) {
    throw new ApiError(400, 'That is already your email', [
      { field: 'email', message: 'That is already your email' },
    ]);
  }

  const taken = await User.exists({ email, _id: { $ne: user._id } });
  if (taken) {
    throw new ApiError(409, 'That email is already in use', [
      { field: 'email', message: 'That email is already in use' },
    ]);
  }

  user.email = email;
  try {
    await user.save();
  } catch (err) {
    if (err.code === 11000) {
      throw new ApiError(409, 'That email is already in use', [
        { field: 'email', message: 'That email is already in use' },
      ]);
    }
    throw err;
  }

  // Re-read without the password hash, so it is never sent back
  const fresh = await User.findById(user._id);
  res.json({ success: true, message: 'Email updated', data: { user: fresh } });
});

// DELETE /api/profile   body: { password }
export const deleteAccount = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  await checkPassword(userId, req.body?.password, 'password');

  const docs = await Document.find({ userId }).select('+fileUrl');
  const docIds = docs.map((d) => d._id);
  const quizIds = (await Quiz.find({ userId }).select('_id')).map((q) => q._id);

  await Promise.all([
    FlashcardProgress.deleteMany({ userId }),
    QuizAttempt.deleteMany({ userId }),
    Question.deleteMany({ quizId: { $in: quizIds } }),
    Quiz.deleteMany({ userId }),
    Flashcard.deleteMany({ documentId: { $in: docIds } }),
    Summary.deleteMany({ documentId: { $in: docIds } }),
    Document.deleteMany({ userId }),
  ]);
  await Promise.all(
  docs.filter((d) => d.fileUrl).map((d) => removeFile(d.fileUrl).catch(() => {}))
);

  res.json({ success: true, message: 'Account deleted' });
});