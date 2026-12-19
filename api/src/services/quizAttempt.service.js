import mongoose from 'mongoose';
import { Quiz } from '../models/Quiz.js';
import { Question } from '../models/Question.js';
import { QuizAttempt } from '../models/QuizAttempt.js';
import { ApiError } from '../utils/ApiError.js';

const TZ = 'Asia/Kathmandu';

// Shows every question with the student's pick, the right answer and the explanation
function buildReview(attempt, questions) {
  const byId = new Map(questions.map((q) => [String(q._id), q]));
  return attempt.answers.map((a) => {
    const q = byId.get(String(a.questionId));
    return {
      questionId: String(a.questionId),
      questionText: q?.questionText ?? '(question removed)',
      options: q?.options ?? [],
      selectedIndex: a.selectedIndex,
      correctIndex: q?.correctIndex ?? null,
      explanation: q?.explanation ?? '',
      topic: a.topic,
      isCorrect: a.isCorrect,
    };
  });
}

function summary(attempt) {
  return {
    id: String(attempt._id),
    quizId: String(attempt.quizId),
    documentId: String(attempt.documentId),
    score: attempt.score,
    total: attempt.total,
    percentage: attempt.percentage,
    timeTakenSeconds: attempt.timeTakenSeconds,
    createdAt: attempt.createdAt,
  };
}

// The server does the marking. The client only sends which option was picked.
export async function submitAttempt(user, { quizId, answers, timeTakenSeconds }) {
  if (!mongoose.isValidObjectId(quizId)) throw new ApiError(404, 'Quiz not found');
  if (!Array.isArray(answers)) throw new ApiError(400, 'answers must be an array');

  // Quiz must belong to this user
  const quiz = await Quiz.findOne({ _id: quizId, userId: user._id });
  if (!quiz) throw new ApiError(404, 'Quiz not found');

  const questions = await Question.find({ quizId: quiz._id }).sort({ _id: 1 });
  if (questions.length === 0) throw new ApiError(400, 'This quiz has no questions');

  const picked = new Map();
  for (const a of answers) {
    const idx = a?.selectedIndex;
    if (idx === null || idx === undefined) continue; // skipped
    if (!Number.isInteger(idx) || idx < 0 || idx > 3) {
      throw new ApiError(400, 'selectedIndex must be 0, 1, 2 or 3');
    }
    picked.set(String(a.questionId), idx);
  }

  // Every question counts; unanswered = wrong
  const graded = questions.map((q) => {
    const selectedIndex = picked.get(String(q._id)) ?? null;
    return {
      questionId: q._id,
      selectedIndex,
      isCorrect: selectedIndex === q.correctIndex,
      topic: q.topic,
    };
  });

  const score = graded.filter((a) => a.isCorrect).length;
  const total = questions.length;
  const seconds = Number(timeTakenSeconds);

  const attempt = await QuizAttempt.create({
    userId: user._id,
    quizId: quiz._id,
    documentId: quiz.documentId,
    answers: graded,
    score,
    total,
    percentage: Math.round((score / total) * 100),
    timeTakenSeconds: Number.isFinite(seconds) && seconds > 0 ? Math.round(seconds) : 0,
  });

  return { ...summary(attempt), review: buildReview(attempt, questions) };
}

export async function listAttempts(user, { quizId, documentId } = {}) {
  const filter = { userId: user._id };
  if (quizId) {
    if (!mongoose.isValidObjectId(quizId)) throw new ApiError(404, 'Quiz not found');
    filter.quizId = quizId;
  }
  if (documentId) {
    if (!mongoose.isValidObjectId(documentId)) throw new ApiError(404, 'Document not found');
    filter.documentId = documentId;
  }
  const attempts = await QuizAttempt.find(filter).sort({ createdAt: -1 }).limit(50);
  return attempts.map(summary);
}

export async function getAttempt(user, id) {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(404, 'Attempt not found');
  const attempt = await QuizAttempt.findOne({ _id: id, userId: user._id });
  if (!attempt) throw new ApiError(404, 'Attempt not found');
  const questions = await Question.find({ quizId: attempt.quizId });
  return { ...summary(attempt), review: buildReview(attempt, questions) };
}

// For the dashboard: average score, last 7 days, weakest topics
export async function getQuizStats(userId) {
  const since = new Date();
  since.setDate(since.getDate() - 6);
  since.setHours(0, 0, 0, 0);

  const [overall, weeklyRows, weakTopics] = await Promise.all([
    QuizAttempt.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: null,
          totalAttempts: { $sum: 1 },
          averageScore: { $avg: '$percentage' },
          bestScore: { $max: '$percentage' },
        },
      },
    ]),
    QuizAttempt.aggregate([
      { $match: { userId, createdAt: { $gte: since } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: TZ } },
          attempts: { $sum: 1 },
          averageScore: { $avg: '$percentage' },
        },
      },
    ]),
    QuizAttempt.aggregate([
      { $match: { userId } },
      { $unwind: '$answers' },
      {
        $group: {
          _id: '$answers.topic',
          total: { $sum: 1 },
          correct: { $sum: { $cond: ['$answers.isCorrect', 1, 0] } },
        },
      },
      {
        $project: {
          _id: 0,
          topic: '$_id',
          total: 1,
          correct: 1,
          accuracy: { $round: [{ $multiply: [{ $divide: ['$correct', '$total'] }, 100] }, 0] },
        },
      },
      { $match: { accuracy: { $lt: 100 } } }, // a topic you got 100% on isn't weak
      { $sort: { accuracy: 1, total: -1 } },
      { $limit: 5 },
    ]),
  ]);

  // Always return 7 days, including days with no quizzes
  const byDay = new Map(weeklyRows.map((r) => [r._id, r]));
  const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: TZ });
  const weekly = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = fmt.format(d); // YYYY-MM-DD in Nepal time
    const row = byDay.get(key);
    weekly.push({
      date: key,
      attempts: row?.attempts ?? 0,
      averageScore: row ? Math.round(row.averageScore) : 0,
    });
  }

  const o = overall[0];
  return {
    totalAttempts: o?.totalAttempts ?? 0,
    averageScore: o ? Math.round(o.averageScore) : 0,
    bestScore: o?.bestScore ?? 0,
    weekly,
    weakTopics,
  };
}