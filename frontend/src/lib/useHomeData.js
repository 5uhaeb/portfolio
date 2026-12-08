import { useEffect, useState, useCallback } from 'react';
import { api, API_URL } from '../api/client.js';
import { subscribeToSocket } from './socket.js';

export function useHomeData() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!API_URL) return;
    let controller;
    const load = async () => {
      controller?.abort();
      const request = new AbortController();
      controller = request;
      try {
        const response = await api.get('/home', { signal: request.signal });
        if (!request.signal.aborted) {
          setData(response.data);
          setError(null);
        }
      } catch {
        if (!request.signal.aborted) setError('Could not load the live profile.');
      }
    };

    load();
    const unsubscribe = subscribeToSocket({
      connect: load,
      'home:updated': doc => {
        controller?.abort();
        setData(doc);
        setError(null);
      },
    });
    return () => {
      controller?.abort();
      unsubscribe();
    };
  }, []);

  const save = useCallback(async (payload) => {
    const { data: fresh } = await api.put('/home', payload);
    setData(fresh);
    return fresh;
  }, []);

  return { data, error, save };
}
