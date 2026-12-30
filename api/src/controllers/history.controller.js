import mongoose from 'mongoose';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { Document } from '../models/Document.js';
import { Summary } from '../models/Summary.js';
import { SummaryView } from '../models/SummaryView.js';
import { QuizAttempt } from '../models/QuizAttempt.js';

const dayInNepal = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kathmandu' });

// POST /api/history/summary/:documentId
export const recordSummaryView = asyncHandler(async (req, res) => {
  const { documentId } = req.params;
  const userId = req.user._id;
  if (!mongoose.isValidObjectId(documentId)) throw new ApiError(404, 'Document not found');

  const owned = await Document.exists({ _id: documentId, userId });
  if (!owned || !(await Summary.exists({ documentId }))) throw new ApiError(404, 'Summary not found');

  const now = new Date();
  await SummaryView.updateOne(
    { userId, documentId, day: dayInNepal.format(now) },
    { viewedAt: now },
    { upsert: true }
  );
  res.json({ success: true });
});

// GET /api/history  -> one entry per studied document, most recently studied first
export const getStudyHistory = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [documents, views, attempts] = await Promise.all([
    Document.find({ userId }).select('fileName'),
    SummaryView.find({ userId }).sort({ viewedAt: -1 }),
    QuizAttempt.find({ userId }).select('-answers').sort({ createdAt: -1 }),
  ]);

  const topics = new Map(
    documents.map((d) => [
      String(d._id),
      { documentId: String(d._id), topic: d.fileName, summaryReads: [], attempts: [] },
    ])
  );

  // Rows for deleted documents have no entry in the map, so they are skipped
  for (const v of views) topics.get(String(v.documentId))?.summaryReads.push(v.viewedAt);
  for (const a of attempts) {
    topics.get(String(a.documentId))?.attempts.push({
      id: String(a._id),
      score: a.score,
      total: a.total,
      percentage: a.percentage,
      createdAt: a.createdAt,
    });
  }

  const history = [...topics.values()]
    .filter((t) => t.summaryReads.length || t.attempts.length)
    .map((t) => ({
      ...t,
      lastStudiedAt: new Date(
        Math.max(...[t.summaryReads[0], t.attempts[0]?.createdAt].filter(Boolean).map(Number))
      ),
    }))
    .sort((a, b) => b.lastStudiedAt - a.lastStudiedAt);

  res.json({ success: true, data: { history } });
});