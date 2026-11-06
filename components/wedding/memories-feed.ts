"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GuestMemory, MemoriesPage } from "@/lib/events/types";

interface FeedState {
  memories: GuestMemory[];
  cursor: string | null;
  status: "loading" | "ready" | "error";
  loadingMore: boolean;
  error: string | null;
}

/** Pages through an event's shared album from the public API, newest first. */
export function useMemoriesFeed(slug: string, { pageSize = 30, refreshKey = 0 } = {}) {
  const [state, setState] = useState<FeedState>({ memories: [], cursor: null, status: "loading", loadingMore: false, error: null });
  const request = useRef(0);

  const fetchPage = useCallback(
    async (before: string | null): Promise<MemoriesPage> => {
      const params = new URLSearchParams({ limit: String(pageSize) });
      if (before) params.set("before", before);
      const response = await fetch(`/api/events/${encodeURIComponent(slug)}/memories?${params}`, { cache: "no-store" });
      const data = (await response.json().catch(() => ({}))) as Partial<MemoriesPage> & { error?: string };
      if (!response.ok) throw new Error(data.error ?? "We couldn't load the album.");
      return { memories: data.memories ?? [], nextCursor: data.nextCursor ?? null };
    },
    [slug, pageSize],
  );

  useEffect(() => {
    const id = ++request.current;
    fetchPage(null)
      .then((page) => {
        if (id !== request.current) return;
        setState({ memories: page.memories, cursor: page.nextCursor, status: "ready", loadingMore: false, error: null });
      })
      .catch((error: Error) => {
        if (id !== request.current) return;
        setState((s) => ({ ...s, status: "error", error: error.message }));
      });
  }, [fetchPage, refreshKey]);

  const loadMore = useCallback(async () => {
    if (!state.cursor || state.loadingMore) return;
    const id = request.current;
    setState((s) => ({ ...s, loadingMore: true, error: null }));
    try {
      const page = await fetchPage(state.cursor);
      if (id !== request.current) return;
      setState((s) => {
        const seen = new Set(s.memories.map((m) => m.id));
        return {
          ...s,
          memories: [...s.memories, ...page.memories.filter((m) => !seen.has(m.id))],
          cursor: page.nextCursor,
          loadingMore: false,
        };
      });
    } catch (error) {
      setState((s) => ({ ...s, loadingMore: false, error: (error as Error).message }));
    }
  }, [fetchPage, state.cursor, state.loadingMore]);

  const retry = useCallback(() => {
    setState((s) => ({ ...s, status: "loading", error: null }));
    const id = ++request.current;
    fetchPage(null)
      .then((page) => {
        if (id === request.current) setState({ memories: page.memories, cursor: page.nextCursor, status: "ready", loadingMore: false, error: null });
      })
      .catch((error: Error) => {
        if (id === request.current) setState((s) => ({ ...s, status: "error", error: error.message }));
      });
  }, [fetchPage]);

  return { ...state, hasMore: state.cursor !== null, loadMore, retry };
}
