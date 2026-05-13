"use client";

import { useEffect, useRef, useState } from "react";

export type FetchState<T> = {
  data: T | null;
  loading: boolean;
  error: Error | null;
};

type Fetcher<T> = (ctx: { signal: AbortSignal }) => Promise<T>;

/**
 * Tiny useEffect-based async data hook with abort handling and stale-response
 * protection. Re-runs whenever any dep in `deps` changes. Keeps stale data
 * visible until new data resolves (no flash of empty state).
 */
export function useFetch<T>(
  fetcher: Fetcher<T>,
  deps: React.DependencyList,
): FetchState<T> {
  const [state, setState] = useState<FetchState<T>>({
    data: null,
    loading: true,
    error: null,
  });

  // Keep the latest fetcher in a ref so changing function identity each render
  // doesn't re-trigger the data effect.
  const fetcherRef = useRef(fetcher);
  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState((prev) =>
      prev.loading && prev.error === null
        ? prev
        : { data: prev.data, loading: true, error: null },
    );

    fetcherRef
      .current({ signal: controller.signal })
      .then((data) => {
        if (cancelled) return;
        setState({ data, loading: false, error: null });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (
          err instanceof DOMException &&
          (err.name === "AbortError" || err.name === "TimeoutError")
        ) {
          return;
        }
        const error =
          err instanceof Error ? err : new Error(String(err ?? "Unknown error"));
        setState({ data: null, loading: false, error });
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return state;
}

/**
 * Debounced variant. Useful for live search where you want to avoid firing
 * a request on every keystroke.
 */
export function useDebouncedFetch<T>(
  fetcher: Fetcher<T>,
  deps: React.DependencyList,
  delayMs = 250,
): FetchState<T> {
  const [tick, setTick] = useState(0);
  const fetcherRef = useRef(fetcher);
  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  useEffect(() => {
    const t = setTimeout(() => setTick((n) => n + 1), delayMs);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return useFetch((ctx) => fetcherRef.current(ctx), [tick]);
}
