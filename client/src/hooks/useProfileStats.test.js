import { renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useProfileStats } from './useProfileStats';

vi.mock('../api/profile.api', () => ({ getProfileStats: async () => ({ quizzesTaken: 3 }) }));

describe('useProfileStats', () => {
  it('returns the stats', async () => {
    const { result } = renderHook(() => useProfileStats());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data.quizzesTaken).toBe(3);
  });
});
