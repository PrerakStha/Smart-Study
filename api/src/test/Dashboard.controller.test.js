import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('../models/Document.js', () => ({
  Document: { aggregate: vi.fn(), findOne: vi.fn(), find: vi.fn(() => ({ sort: () => ({ limit: () => ({ select: async () => [] }) }) })) },
}));


vi.mock('../utils/asyncHandler.js', () => ({
  asyncHandler: (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next),
}));

import { Document } from '../models/Document.js';
import { getDashboardStats } from '../controllers/dashboard.controller.js';

const userId = 'user-1';

const mockRes = () => {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
};



const setupDb = ({ byStatus = [], totals = [], perDay = [], latest = null } = {}) => {
  Document.aggregate.mockImplementation((pipeline) => {
    const match = pipeline[0].$match;
    if (match.uploadedAt) return Promise.resolve(perDay);
    if (match.status === 'ready') return Promise.resolve(totals);
    return Promise.resolve(byStatus);
  });

  const sort = vi.fn().mockResolvedValue(latest);
  Document.findOne.mockReturnValue({ sort });
  return { sort };
};

const run = async () => {
  const res = mockRes();
  const next = vi.fn();
  await getDashboardStats({ user: { _id: userId } }, res, next);
  return { res, next, body: res.json.mock.calls[0]?.[0] };
};

beforeEach(() => {
  Document.aggregate.mockReset();
  Document.findOne.mockReset();
  // Sunday 29 Nov 2026, 12:00 local time. Built with local-time parts so the
  // tests behave the same whatever timezone the machine running them is in.
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 10, 29, 12, 0, 0));
});

afterEach(() => vi.useRealTimers());

describe('getDashboardStats - status counts', () => {
  it('maps status rows to counts and totals the documents', async () => {
    setupDb({
      byStatus: [
        { _id: 'ready', count: 5 },
        { _id: 'processing', count: 2 },
        { _id: 'failed', count: 1 },
      ],
    });

    const { body } = await run();

    expect(body.data.stats).toMatchObject({ ready: 5, processing: 2, failed: 1, documents: 8 });
  });

  it('defaults missing statuses to 0', async () => {
    setupDb({ byStatus: [{ _id: 'ready', count: 3 }] });

    const { body } = await run();

    expect(body.data.stats).toMatchObject({ ready: 3, processing: 0, failed: 0, documents: 3 });
  });

  it('returns all zeros for a user with no documents', async () => {
    setupDb();

    const { body } = await run();

    expect(body.data.stats).toEqual({
      documents: 0,
      processing: 0,
      ready: 0,
      failed: 0,
      questions: 0,
      flashcards: 0,
    });
  });
});

describe('getDashboardStats - questions and flashcards', () => {
  it('reports the totals from the aggregation', async () => {
    setupDb({ totals: [{ _id: null, questions: 42, flashcards: 17 }] });

    const { body } = await run();

    expect(body.data.stats.questions).toBe(42);
    expect(body.data.stats.flashcards).toBe(17);
  });

  it('falls back to 0 when there are no ready documents', async () => {
    setupDb({ totals: [] });

    const { body } = await run();

    expect(body.data.stats.questions).toBe(0);
    expect(body.data.stats.flashcards).toBe(0);
  });

  it('only sums documents that are ready', async () => {
    setupDb();
    await run();

    const pipelines = Document.aggregate.mock.calls.map(([p]) => p);
    const totalsPipeline = pipelines.find((p) => p[0].$match.status === 'ready');
    expect(totalsPipeline[0].$match).toEqual({ userId, status: 'ready' });
  });
});

describe('getDashboardStats - 7 day activity', () => {
  it('returns 7 consecutive days ending today, oldest first', async () => {
    setupDb();

    const { body } = await run();

    expect(body.data.week.map((d) => d.date)).toEqual([
      '2026-11-23',
      '2026-11-24',
      '2026-11-25',
      '2026-11-26',
      '2026-11-27',
      '2026-11-28',
      '2026-11-29',
    ]);
    expect(body.data.week.map((d) => d.label)).toEqual([
      'Mon',
      'Tue',
      'Wed',
      'Thu',
      'Fri',
      'Sat',
      'Sun',
    ]);
  });

  it('fills in upload counts and uses 0 for days with no uploads', async () => {
    setupDb({
      perDay: [
        { _id: '2026-11-25', count: 3 },
        { _id: '2026-11-29', count: 1 },
      ],
    });

    const { body } = await run();
    const counts = Object.fromEntries(body.data.week.map((d) => [d.date, d.count]));

    expect(counts).toEqual({
      '2026-11-23': 0,
      '2026-11-24': 0,
      '2026-11-25': 3,
      '2026-11-26': 0,
      '2026-11-27': 0,
      '2026-11-28': 0,
      '2026-11-29': 1,
    });
  });

  it('ignores aggregation rows outside the 7-day window', async () => {
    setupDb({ perDay: [{ _id: '2026-01-01', count: 99 }] });

    const { body } = await run();

    expect(body.data.week.every((d) => d.count === 0)).toBe(true);
  });

  it('queries uploads since local midnight 6 days ago', async () => {
    setupDb();
    await run();

    const pipelines = Document.aggregate.mock.calls.map(([p]) => p);
    const perDayPipeline = pipelines.find((p) => p[0].$match.uploadedAt);

    const expectedSince = new Date(2026, 10, 23, 0, 0, 0, 0);
    expect(perDayPipeline[0].$match.userId).toBe(userId);
    expect(perDayPipeline[0].$match.uploadedAt.$gte).toEqual(expectedSince);
  });

  it('groups by day in the Asia/Kathmandu timezone', async () => {
    setupDb();
    await run();

    const pipelines = Document.aggregate.mock.calls.map(([p]) => p);
    const perDayPipeline = pipelines.find((p) => p[0].$match.uploadedAt);

    expect(perDayPipeline[1].$group._id.$dateToString).toEqual({
      format: '%Y-%m-%d',
      date: '$uploadedAt',
      timezone: 'Asia/Kathmandu',
    });
  });
});

describe('getDashboardStats - latest summary', () => {
  it('returns the most recent ready document that has a summary', async () => {
    const latest = { _id: 'd9', summaryPreview: 'Photosynthesis basics' };
    const { sort } = setupDb({ latest });

    const { body } = await run();

    expect(Document.findOne).toHaveBeenCalledWith({
      userId,
      status: 'ready',
      summaryPreview: { $ne: null },
    });
    expect(sort).toHaveBeenCalledWith({ uploadedAt: -1 });
    expect(body.data.latestSummary).toBe(latest);
  });

  it('returns null when there is no summary yet', async () => {
    setupDb({ latest: null });

    const { body } = await run();

    expect(body.data.latestSummary).toBeNull();
  });
});

describe('getDashboardStats - scoping and response shape', () => {
  it("scopes every query to the logged-in user's documents", async () => {
    setupDb();
    await run();

    expect(Document.aggregate).toHaveBeenCalledTimes(3);
    for (const [pipeline] of Document.aggregate.mock.calls) {
      expect(pipeline[0].$match.userId).toBe(userId);
    }
    expect(Document.findOne.mock.calls[0][0].userId).toBe(userId);
  });

  it('responds with the expected structure', async () => {
    setupDb({
      byStatus: [{ _id: 'ready', count: 1 }],
      totals: [{ _id: null, questions: 5, flashcards: 6 }],
    });

    const { body, next } = await run();

    expect(body).toEqual({
      success: true,
      data: {
        quiz: expect.any(Object),
        progress: expect.any(Object),
        stats: {
          documents: 1,
          processing: 0,
          ready: 1,
          failed: 0,
          questions: 5,
          flashcards: 6,
        },
        week: expect.any(Array),
        latestSummary: null,
      },
    });
    expect(body.data.week).toHaveLength(7);
    expect(next).not.toHaveBeenCalled();
  });
});

describe('getDashboardStats - errors', () => {
  it('forwards database errors to next() without responding', async () => {
    const dbError = new Error('aggregate failed');
    Document.aggregate.mockRejectedValue(dbError);
    Document.findOne.mockReturnValue({ sort: vi.fn().mockResolvedValue(null) });

    const res = mockRes();
    const next = vi.fn();
    await getDashboardStats({ user: { _id: userId } }, res, next);

    expect(next).toHaveBeenCalledWith(dbError);
    expect(res.json).not.toHaveBeenCalled();
  });
});
vi.mock('../models/FlashcardProgress.js', () => ({
  FlashcardProgress: { aggregate: vi.fn(async () => []) },
}));
vi.mock('../services/quizAttempt.service.js', () => ({
  getQuizStats: vi.fn(async () => ({})),
}));
