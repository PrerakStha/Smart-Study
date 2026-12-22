import { useCallback, useEffect, useRef, useState } from 'react';

// Runs an async function on mount (and again whenever `deps` change) and tracks loading / error / data.
//   const { loading, error, data, reload } = useRequest(() => listQuizAttempts({ documentId: id }), [id]);
export function useRequest(fetcher, deps = []) {
  const [state, setState] = useState({ loading: true, error: '', data: null });
  const requestId = useRef(0);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher; // always call the latest function

  const load = useCallback(async () => {
    const mine = ++requestId.current; // ignore replies from older requests
    setState({ loading: true, error: '', data: null });
    try {
      const data = await fetcherRef.current();
      if (mine === requestId.current) setState({ loading: false, error: '', data });
    } catch (err) {
      if (mine === requestId.current) {
        setState({
          loading: false,
          error: err.response?.data?.message || 'Something went wrong. Please try again.',
          data: null,
        });
      }
    }
  }, []);

  useEffect(() => {
    load();
    return () => {
      requestId.current += 1;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load, ...deps]);

  return { ...state, reload: load };
}
