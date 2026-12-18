import { useCallback, useEffect, useState } from 'react';

interface Entry<T> {
  promise: Promise<T>;
  data?: T;
  error?: unknown;
  at: number;
}
const cache = new Map<string, Entry<unknown>>();
const TTL_MS = 60_000;

function load<T>(key: string, fetcher: () => Promise<T>, force: boolean): Entry<T> {
  const hit = cache.get(key) as Entry<T> | undefined;
  if (hit && !force && !hit.error && Date.now() - hit.at < TTL_MS) return hit;
  const entry: Entry<T> = { at: Date.now(), promise: undefined as unknown as Promise<T> };
  entry.promise = fetcher().then(
    (d) => ((entry.data = d), d),
    (e) => {
      entry.error = e;
      cache.delete(key); // never cache failures
      throw e;
    }
  );
  cache.set(key, entry as Entry<unknown>);
  return entry;
}

export interface Resource<T> {
  data: T | undefined;
  error: unknown;
  loading: boolean;
  reload: () => void;
}

/** Tiny shared-cache fetch hook: one in-flight request per key, 60s freshness, failures are never cached. */
export function useResource<T>(key: string | null, fetcher: () => Promise<T>): Resource<T> {
  const [state, setState] = useState<{ data?: T; error?: unknown; loading: boolean }>(() => {
    const hit = key ? (cache.get(key) as Entry<T> | undefined) : undefined;
    return { data: hit?.data, loading: key !== null && !hit?.data };
  });
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    if (key === null) {
      setState({ loading: false });
      return;
    }
    let alive = true;
    const entry = load(key, fetcher, nonce > 0);
    setState((s) => ({ data: entry.data ?? s.data, error: undefined, loading: entry.data === undefined }));
    entry.promise.then(
      (data) => alive && setState({ data, loading: false }),
      (error) => alive && setState((s) => ({ data: s.data, error, loading: false }))
    );
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, nonce]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  return { ...state, error: state.error, reload } as Resource<T>;
}
