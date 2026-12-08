import { useCallback, useEffect, useState } from 'react';
import { api, API_URL } from '../api/client.js';
import { subscribeToSocket } from './socket.js';

/**
 * Drives a section's data layer end-to-end.
 *
 *   resource:  "skills" | "projects" | "experience" | "certificates"
 *
 * Returns: { items, loading, error, create, update, remove, reorder }
 *
 * Every mutation hits the backend, which broadcasts a socket event that this hook
 * (and every other connected client) handles to update local state — so the admin's
 * save shows up in every visitor's browser within a beat.
 */
export function useRealtimeList(resource) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(Boolean(API_URL));
  const [error, setError] = useState(null);

  // Initial fetch
  useEffect(() => {
    if (!API_URL) return;
    let controller;
    setLoading(true);
    const load = () => {
      controller?.abort();
      const request = new AbortController();
      controller = request;
      return api.get(`/${resource}`, { signal: request.signal })
      .then((res) => {
        if (!request.signal.aborted) {
          setItems(res.data);
          setError(null);
        }
      })
      .catch(() => {
        if (!request.signal.aborted) setError('Could not load live content.');
      })
      .finally(() => {
        if (!request.signal.aborted) setLoading(false);
      });
    };
    load();
    const unsubscribe = subscribeToSocket({ connect: load });
    return () => {
      unsubscribe();
      controller?.abort();
    };
  }, [resource]);

  // Socket subscriptions
  useEffect(() => {
    const onCreated = (doc) => setItems((prev) => prev.some(item => item._id === doc._id) ? prev : [...prev, doc]);
    const onUpdated = (doc) =>
      setItems((prev) => prev.map((it) => (it._id === doc._id ? doc : it)));
    const onDeleted = ({ _id }) =>
      setItems((prev) => prev.filter((it) => it._id !== _id));
    const onReordered = (fresh) => setItems(fresh);

    return subscribeToSocket({
      [`${resource}:created`]: onCreated,
      [`${resource}:updated`]: onUpdated,
      [`${resource}:deleted`]: onDeleted,
      [`${resource}:reordered`]: onReordered,
    });
  }, [resource]);

  const create = useCallback(
    async (payload) => {
      const { data } = await api.post(`/${resource}`, payload);
      setItems(prev => prev.some(item => item._id === data._id) ? prev : [...prev, data]);
      return data;
    },
    [resource]
  );

  const update = useCallback(
    async (id, payload) => {
      const { data } = await api.put(`/${resource}/${id}`, payload);
      setItems(prev => prev.map(item => item._id === data._id ? data : item));
      return data;
    },
    [resource]
  );

  const remove = useCallback(
    async (id) => {
      await api.delete(`/${resource}/${id}`);
      setItems(prev => prev.filter(item => item._id !== id));
    },
    [resource]
  );

  const reorder = useCallback(
    async (ids) => {
      // Preserve other categories when dragging only education/experience items.
      setItems(prev => {
        const byId = new Map(prev.map(item => [item._id, item]));
        const selected = new Set(ids);
        const sorted = ids.map(id => byId.get(id)).filter(Boolean);
        let index = 0;
        return prev.map(item => selected.has(item._id) ? sorted[index++] : item);
      });
      try {
        const { data } = await api.put(`/${resource}/reorder`, { ids });
        setItems(data);
        setError(null);
      } catch (err) {
        setError(err?.response?.data?.error || 'Could not save item order.');
        try { const { data } = await api.get(`/${resource}`); setItems(data); } catch { /* Keep the error visible. */ }
      }
    },
    [resource]
  );

  return { items, loading, error, create, update, remove, reorder };
}
