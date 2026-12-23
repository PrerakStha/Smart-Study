import { describe, it, expect, beforeEach, vi } from 'vitest';
import { getDashboardStats } from '../src/controllers/dashboard.controller.js';
import { Document } from '../src/models/Document.js';

vi.mock('../src/models/Document.js', () => ({
  Document: {
    aggregate: vi.fn(),
    findOne: vi.fn(), find: vi.fn(() => ({ sort: () => ({ limit: () => ({ select: async () => [] }) }) })),
  },
}));

describe('Dashboard Controller', () => {
  let req;
  let res;

  beforeEach(() => {
    req = {
      user: {
        _id: 'user123',
      },
    };

    res = {
      json: vi.fn(),
    };

    vi.clearAllMocks();
  });

  it('should return dashboard statistics successfully', async () => {
    Document.aggregate
      .mockResolvedValueOnce([
        { _id: 'ready', count: 5 },
        { _id: 'processing', count: 2 },
        { _id: 'failed', count: 1 },
      ])
      .mockResolvedValueOnce([
        {
          questions: 100,
          flashcards: 50,
        },
      ])
      .mockResolvedValueOnce([
        { _id: '2026-12-01', count: 3 },
        { _id: '2026-12-02', count: 2 },
      ]);

    const mockSummary = {
      _id: 'doc1',
      summaryPreview: 'Sample summary',
    };

    Document.findOne.mockReturnValue({
      sort: vi.fn().mockResolvedValue(mockSummary),
    });

    await getDashboardStats(req, res);

    expect(Document.aggregate).toHaveBeenCalledTimes(3);
    expect(Document.findOne).toHaveBeenCalled();

    expect(res.json).toHaveBeenCalled();

    const response = res.json.mock.calls[0][0];

    expect(response.success).toBe(true);
    expect(response.data.stats.ready).toBe(5);
    expect(response.data.stats.processing).toBe(2);
    expect(response.data.stats.failed).toBe(1);
    expect(response.data.stats.questions).toBe(100);
    expect(response.data.stats.flashcards).toBe(50);
    expect(response.data.latestSummary).toEqual(mockSummary);
  });

  it('should return zero statistics when no documents exist', async () => {
    Document.aggregate
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([]);

    Document.findOne.mockReturnValue({
      sort: vi.fn().mockResolvedValue(null),
    });

    await getDashboardStats(req, res);

    const response = res.json.mock.calls[0][0];

    expect(response.success).toBe(true);
    expect(response.data.stats.documents).toBe(0);
    expect(response.data.stats.processing).toBe(0);
    expect(response.data.stats.ready).toBe(0);
    expect(response.data.stats.failed).toBe(0);
    expect(response.data.stats.questions).toBe(0);
    expect(response.data.stats.flashcards).toBe(0);
  });
});
vi.mock('../src/models/FlashcardProgress.js', () => ({
  FlashcardProgress: { aggregate: vi.fn(async () => []) },
}));
vi.mock('../src/services/quizAttempt.service.js', () => ({
  getQuizStats: vi.fn(async () => ({})),
}));
