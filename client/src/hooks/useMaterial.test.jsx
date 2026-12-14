
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { useMaterial } from './useMaterial';
import { getDocumentMaterial } from '../api/documents.api';

vi.mock('../api/documents.api', () => ({
  getDocumentMaterial: vi.fn(),
}));

describe('useMaterial', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('starts in loading state', () => {
    getDocumentMaterial.mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => useMaterial('doc-1'));

    expect(result.current.loading).toBe(true);
    expect(result.current.error).toBe('');
    expect(result.current.data).toBeNull();
  });

  it('loads study material successfully', async () => {
    const material = {
      document: { id: 'doc-1', fileName: 'Notes.pdf' },
      summary: { content: 'Study summary', keyPoints: ['Point one'] },
      quiz: { questions: [] },
      flashcards: [],
    };

    getDocumentMaterial.mockResolvedValue(material);

    const { result } = renderHook(() => useMaterial('doc-1'));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.data).toEqual(material);
    expect(getDocumentMaterial).toHaveBeenCalledWith('doc-1');
  });

  it('shows API error when loading fails', async () => {
    getDocumentMaterial.mockRejectedValue({
      response: { data: { message: 'Document not found' } },
    });

    const { result } = renderHook(() => useMaterial('doc-1'));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBe('Document not found');
    expect(result.current.data).toBeNull();
  });

  it('shows default error when API message is missing', async () => {
    getDocumentMaterial.mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useMaterial('doc-1'));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBe(
      'Could not load this study material.'
    );
  });

  it('reloads study material when reload is called', async () => {
    getDocumentMaterial
      .mockResolvedValueOnce({ document: { fileName: 'Old.pdf' } })
      .mockResolvedValueOnce({ document: { fileName: 'New.pdf' } });

    const { result } = renderHook(() => useMaterial('doc-1'));

    await waitFor(() => {
      expect(result.current.data?.document.fileName).toBe('Old.pdf');
    });

    await act(async () => {
      await result.current.reload();
    });

    expect(result.current.data.document.fileName).toBe('New.pdf');
    expect(getDocumentMaterial).toHaveBeenCalledTimes(2);
  });

  it('loads again when document ID changes', async () => {
    getDocumentMaterial
      .mockResolvedValueOnce({ document: { fileName: 'First.pdf' } })
      .mockResolvedValueOnce({ document: { fileName: 'Second.pdf' } });

    const { result, rerender } = renderHook(
      ({ id }) => useMaterial(id),
      { initialProps: { id: 'doc-1' } }
    );

    await waitFor(() => {
      expect(result.current.data?.document.fileName).toBe('First.pdf');
    });

    rerender({ id: 'doc-2' });

    await waitFor(() => {
      expect(result.current.data?.document.fileName).toBe('Second.pdf');
    });

    expect(getDocumentMaterial).toHaveBeenLastCalledWith('doc-2');
  });
});
