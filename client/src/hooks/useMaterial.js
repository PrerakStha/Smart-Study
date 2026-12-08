import { useCallback, useEffect, useRef, useState } from 'react';
import { getDocumentMaterial } from '../api/documents.api';

// Loads the generated study material for one document.
// Used by the summary, quiz and flashcards pages.
export function useMaterial(documentId) {
  const [state, setState] = useState({ loading: true, error: '', data: null });
  const requestId = useRef(0);

  const load = useCallback(async () => {
    const mine = ++requestId.current; // ignore replies from older requests
    setState({ loading: true, error: '', data: null });
    try {
      const data = await getDocumentMaterial(documentId);
      if (mine === requestId.current) setState({ loading: false, error: '', data });
    } catch (err) {
      if (mine === requestId.current) {
        setState({
          loading: false,
          error: err.response?.data?.message || 'Could not load this study material.',
          data: null,
        });
      }
    }
  }, [documentId]);

  useEffect(() => {
    load();
    return () => {
      requestId.current += 1;
    };
  }, [load]);

  return { ...state, reload: load };
}