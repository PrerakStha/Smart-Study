import { renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useProgress } from './useProgress';

vi.mock('../api/profile.api', () => ({ getProfileStats: async () => { throw new Error('offline'); } }));
vi.mock('../api/progress.api', () => ({ getStudyStreak: async () => null }));
vi.mock('../api/quizAttempts.api', () => ({ listQuizAttempts: async () => [] }));

describe('useProgress', () => {
  it('shows an error when stats cannot load', async () => {
    const { result } = renderHook(() => useProgress());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe('Could not load your progress.');
  });
});
