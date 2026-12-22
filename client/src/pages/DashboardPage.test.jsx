import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../hooks/useAuth', () => ({ useAuth: () => ({ user: { name: 'Riwaj Shrestha', role: 'student' } }) }));
vi.mock('../hooks/useDocuments', () => ({
  useDocuments: () => ({
    loading: false,
    error: '',
    documents: [
      { id: 'd1', fileName: 'Databases.pdf', fileType: 'pdf', status: 'ready', questionCount: 6, flashcardCount: 8, summaryPreview: 'x', uploadedAt: '2026-12-10T00:00:00.000Z' },
    ],
  }),
}));
vi.mock('../api/profile.api', () => ({
  getProfileStats: vi.fn().mockResolvedValue({
    memberSince: null, documents: 1, readyDocuments: 1, quizzesTaken: 2, averageScore: 75, bestScore: 80,
    flashcards: { total: 8, mastered: 3, learning: 1, percentMastered: 38 }, weakTopics: [],
  }),
}));
vi.mock('../api/progress.api', () => ({ getStudyStreak: vi.fn().mockResolvedValue({ current: 2, longest: 2 }) }));
vi.mock('../api/quizAttempts.api', () => ({ listQuizAttempts: vi.fn().mockResolvedValue([]) }));

import DashboardPage from './DashboardPage';

describe('DashboardPage', () => {
  it('shows the new study-progress section and keeps the existing document widgets', async () => {
    render(<MemoryRouter><DashboardPage /></MemoryRouter>);

    // new: loaded from quiz attempts, flashcard progress and the streak
    expect(await screen.findByRole('heading', { name: 'Study progress' })).toBeInTheDocument();
    expect(await screen.findByText('Quizzes taken')).toBeInTheDocument();
    expect(screen.getByText('2 days')).toBeInTheDocument();

    // existing: still there
    expect(screen.getAllByText('Databases.pdf').length).toBeGreaterThan(0);
  });
});
