import { renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useDocuments } from './useDocuments';

vi.mock('../api/documents.api', () => ({
  listDocuments: () => Promise.reject(new Error('offline')),
}));

describe('useDocuments', () => {
  it('shows an error when documents cannot load', async () => {
    const { result } = renderHook(() => useDocuments());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe('Could not load your documents.');
  });
});
