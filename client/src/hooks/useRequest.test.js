import { renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useRequest } from './useRequest';

describe('useRequest', () => {
  it('returns the data after loading', async () => {
    const { result } = renderHook(() => useRequest(async () => 'done'));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data).toBe('done');
  });
});
