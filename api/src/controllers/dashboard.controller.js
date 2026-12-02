import { Document } from '../models/Document.js';
import { asyncHandler } from '../utils/asyncHandler.js';


export const getDashboardStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  
  const since = new Date();
  since.setHours(0, 0, 0, 0);
  since.setDate(since.getDate() - 6);

  const [byStatus, madeTotals, perDay, latestSummary] = await Promise.all([
    
    Document.aggregate([
      { $match: { userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),

    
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

    
    Document.findOne({ userId, status: 'ready', summaryPreview: { $ne: null } }).sort({
      uploadedAt: -1,
    }),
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

  res.json({
    success: true,
    data: {
      stats: {
        documents: counts.processing + counts.ready + counts.failed,
        ...counts,
        questions: madeTotals[0]?.questions || 0,
        flashcards: madeTotals[0]?.flashcards || 0,
      },
      week,
      latestSummary,
    },
  });
});
