import { renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { getFlashcardDeck } from '../api/progress.api';
import { useFlashcardDeck } from './useFlashcardDeck';

vi.mock('../api/progress.api', () => ({ getFlashcardDeck: vi.fn(async () => []) }));

describe('useFlashcardDeck', () => {
  it('asks for the deck of the given document', async () => {
    const { result } = renderHook(() => useFlashcardDeck('doc1'));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(getFlashcardDeck).toHaveBeenCalledWith('doc1');
  });
});
