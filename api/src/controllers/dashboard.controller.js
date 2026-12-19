import { Document } from '../models/Document.js';
import { FlashcardProgress } from '../models/FlashcardProgress.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getQuizStats } from '../services/quizAttempt.service.js';

export const getDashboardStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  // Start of the day 6 days ago (so the chart shows 7 days including today)
  const since = new Date();
  since.setHours(0, 0, 0, 0);
  since.setDate(since.getDate() - 6);

  const [byStatus, madeTotals, perDay, latestSummary, quiz, flashcardProgress, readyDocs] =
    await Promise.all([
      // How many documents in each status
      Document.aggregate([
        { $match: { userId } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),

      // Total questions and flashcards made from ready documents
      Document.aggregate([
        { $match: { userId, status: 'ready' } },
        {
          $group: {
            _id: null,
            questions: { $sum: '$questionCount' },
            flashcards: { $sum: '$flashcardCount' },
          },
        },
      ]),

      // Documents uploaded per day, last 7 days
      Document.aggregate([
        { $match: { userId, uploadedAt: { $gte: since } } },
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$uploadedAt', timezone: 'Asia/Kathmandu' },
            },
            count: { $sum: 1 },
          },
        },
      ]),

      // Newest summary for the dashboard card
      Document.findOne({ userId, status: 'ready', summaryPreview: { $ne: null } }).sort({
        uploadedAt: -1,
      }),

      // Quiz results: average score, weekly progress, weak topics
      getQuizStats(userId),

      // Flashcard progress: mastered / learning, per document
      FlashcardProgress.aggregate([
        { $match: { userId } },
        {
          $group: {
            _id: { documentId: '$documentId', status: '$status' },
            count: { $sum: 1 },
          },
        },
      ]),

      // Newest 10 ready documents, for the per-document progress list
      Document.find({ userId, status: 'ready' })
        .sort({ uploadedAt: -1 })
        .limit(10)
        .select('fileName flashcardCount'),
    ]);

  const counts = { processing: 0, ready: 0, failed: 0 };
  byStatus.forEach((row) => {
    counts[row._id] = row.count;
  });

  const perDayMap = Object.fromEntries(perDay.map((row) => [row._id, row.count]));
  const week = [];
  for (let i = 0; i < 7; i++) {
    const day = new Date(since);
    day.setDate(since.getDate() + i);
    const key = day.toLocaleDateString('en-CA'); // looks like 2026-11-29
    week.push({
      date: key,
      label: day.toLocaleDateString('en-US', { weekday: 'short' }),
      count: perDayMap[key] || 0,
    });
  }

  // Flashcard progress totals and per-document numbers
  const progressByDoc = new Map();
  let mastered = 0;
  let learning = 0;
  flashcardProgress.forEach((row) => {
    const id = String(row._id.documentId);
    const entry = progressByDoc.get(id) || { mastered: 0, learning: 0 };
    entry[row._id.status] = row.count;
    progressByDoc.set(id, entry);
    if (row._id.status === 'mastered') mastered += row.count;
    if (row._id.status === 'learning') learning += row.count;
  });

  const totalFlashcards = madeTotals[0]?.flashcards || 0;

  const documents = readyDocs.map((d) => {
    const p = progressByDoc.get(String(d._id)) || { mastered: 0, learning: 0 };
    const total = d.flashcardCount || 0;
    return {
      id: String(d._id),
      fileName: d.fileName,
      flashcards: total,
      mastered: p.mastered,
      learning: p.learning,
      percentMastered: total ? Math.round((p.mastered / total) * 100) : 0,
    };
  });

  res.json({
    success: true,
    data: {
      stats: {
        documents: counts.processing + counts.ready + counts.failed,
        ...counts,
        questions: madeTotals[0]?.questions || 0,
        flashcards: totalFlashcards,
      },
      week,
      latestSummary,
      quiz, // { totalAttempts, averageScore, bestScore, weekly, weakTopics }
      progress: {
        flashcards: {
          total: totalFlashcards,
          mastered,
          learning,
          unreviewed: Math.max(0, totalFlashcards - mastered - learning),
          percentMastered: totalFlashcards ? Math.round((mastered / totalFlashcards) * 100) : 0,
        },
        documents, // per-document flashcard progress
      },
    },
  });
});