"use client";

// Frontend-only demo state shared by every page.
//
// - Event details, memories, likes and settings live in memory and are mirrored
//   to localStorage on a best-effort basis so the demo survives navigation.
// - The admin "session" is a single boolean flag in sessionStorage. No email,
//   password or token is ever stored. This is NOT real authentication.
//
// When Supabase is introduced, replace the bodies of `demoActions` with API
// calls and swap `load()` for a fetch. Components only talk to this module.

import { useSyncExternalStore } from "react";
import { DEFAULT_DESIGN, getPalette } from "./event-design";
import { DEMO_CREDENTIALS, DEMO_EVENT, DEMO_SETTINGS, SEED_MEMORIES } from "./mock-data";
import type { EventDetails, GallerySettings, ImageAsset, Memory, MemoryMoment } from "./types";

export interface DemoState {
  event: EventDetails;
  memories: Memory[];
  likedIds: string[];
  settings: GallerySettings;
  adminSignedIn: boolean;
  /** Id of the memory most recently submitted from the upload form. */
  lastAddedId: string | null;
  /** True when the browser refused to save (e.g. storage quota reached). */
  storageWarning: boolean;
}

interface PersistedState {
  version: 1;
  event: EventDetails;
  memories: Memory[];
  likedIds: string[];
  settings: GallerySettings;
}

// v2: image paths moved in the Evermory redesign, so v1 data would show broken photos.
const STORAGE_KEY = "memorylane-demo-v2";
const ADMIN_FLAG_KEY = "memorylane-demo-admin";

function initialState(): DemoState {
  return {
    event: DEMO_EVENT,
    memories: SEED_MEMORIES,
    likedIds: [],
    settings: DEMO_SETTINGS,
    adminSignedIn: false,
    lastAddedId: null,
    storageWarning: false,
  };
}

const serverState = initialState();
let state: DemoState | null = null;
const listeners = new Set<() => void>();
let storageListenerAttached = false;

function load(): DemoState {
  const next = initialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Partial<PersistedState>;
      if (saved.version === 1) {
        if (saved.event) {
          next.event = { ...next.event, ...saved.event };
          // Saved before templates had palettes, or an id that no longer exists.
          if (!getPalette(next.event.templateId, next.event.paletteId)) {
            next.event = { ...next.event, templateId: DEFAULT_DESIGN.templateId, paletteId: DEFAULT_DESIGN.paletteId };
          }
        }
        if (Array.isArray(saved.memories)) next.memories = saved.memories;
        if (Array.isArray(saved.likedIds)) next.likedIds = saved.likedIds;
        if (saved.settings) next.settings = { ...next.settings, ...saved.settings };
      }
    }
  } catch {
    // Corrupt or unavailable storage: fall back to the seed data.
  }
  try {
    next.adminSignedIn = window.sessionStorage.getItem(ADMIN_FLAG_KEY) === "1";
  } catch {
    // sessionStorage unavailable (private mode etc.): stay signed out.
  }
  return next;
}

function persist(s: DemoState): boolean {
  const payload: PersistedState = {
    version: 1,
    event: s.event,
    memories: s.memories,
    likedIds: s.likedIds,
    settings: s.settings,
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    // Most likely the quota was hit by uploaded photos. Save everything else so
    // edits and likes still persist; uploads then last only for this page view.
    try {
      const lighter = { ...payload, memories: s.memories.filter((m) => !m.isGuestUpload) };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lighter));
    } catch {
      // Give up quietly; the in-memory state is still correct.
    }
    return false;
  }
}

function getSnapshot(): DemoState {
  if (!state) state = load();
  return state;
}

function getServerSnapshot(): DemoState {
  return serverState;
}

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!storageListenerAttached) {
    storageListenerAttached = true;
    // Keep multiple open tabs in step, e.g. admin in one tab, album in another.
    window.addEventListener("storage", (event) => {
      if (event.key !== STORAGE_KEY) return;
      const current = getSnapshot();
      state = { ...load(), adminSignedIn: current.adminSignedIn, lastAddedId: current.lastAddedId };
      emit();
    });
  }
  return () => {
    listeners.delete(listener);
  };
}

function update(updater: (current: DemoState) => DemoState, options: { persist?: boolean } = {}) {
  const next = updater(getSnapshot());
  const saved = options.persist === false ? true : persist(next);
  state = { ...next, storageWarning: !saved };
  emit();
}

function updateMemory(id: string, patch: (memory: Memory) => Memory) {
  update((s) => ({ ...s, memories: s.memories.map((m) => (m.id === id ? patch(m) : m)) }));
}

export interface NewMemoryInput {
  image: ImageAsset;
  caption: string;
  guestName?: string;
  moment: MemoryMoment;
}

export const demoActions = {
  addMemory(input: NewMemoryInput): Memory {
    const memory: Memory = {
      id: `guest_${crypto.randomUUID()}`,
      eventId: getSnapshot().event.id,
      image: input.image,
      caption: input.caption,
      guestName: input.guestName || undefined,
      moment: input.moment,
      createdAt: new Date().toISOString(),
      likes: 0,
      hidden: false,
      isGuestUpload: true,
    };
    update((s) => ({ ...s, memories: [memory, ...s.memories], lastAddedId: memory.id }));
    return memory;
  },

  clearLastAdded() {
    if (getSnapshot().lastAddedId) update((s) => ({ ...s, lastAddedId: null }), { persist: false });
  },

  toggleLike(id: string) {
    update((s) => {
      const liked = s.likedIds.includes(id);
      return {
        ...s,
        likedIds: liked ? s.likedIds.filter((x) => x !== id) : [...s.likedIds, id],
        memories: s.memories.map((m) =>
          m.id === id ? { ...m, likes: Math.max(0, m.likes + (liked ? -1 : 1)) } : m,
        ),
      };
    });
  },

  setHidden(id: string, hidden: boolean) {
    updateMemory(id, (m) => ({ ...m, hidden }));
  },

  deleteMemory(id: string) {
    update((s) => ({
      ...s,
      memories: s.memories.filter((m) => m.id !== id),
      likedIds: s.likedIds.filter((x) => x !== id),
    }));
  },

  updateEvent(patch: Partial<EventDetails>) {
    update((s) => ({ ...s, event: { ...s.event, ...patch } }));
  },

  updateSettings(patch: Partial<GallerySettings>) {
    update((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
  },

  /** Simulated sign-in against the demo credentials shown on the login page. */
  signIn(email: string, password: string): boolean {
    const ok =
      email.trim().toLowerCase() === DEMO_CREDENTIALS.email && password === DEMO_CREDENTIALS.password;
    if (!ok) return false;
    try {
      window.sessionStorage.setItem(ADMIN_FLAG_KEY, "1");
    } catch {
      // Without sessionStorage the flag lasts until the page reloads.
    }
    update((s) => ({ ...s, adminSignedIn: true }), { persist: false });
    return true;
  },

  signOut() {
    try {
      window.sessionStorage.removeItem(ADMIN_FLAG_KEY);
    } catch {
      // Nothing to clear.
    }
    update((s) => ({ ...s, adminSignedIn: false }), { persist: false });
  },

  /** Restore the original sample event and memories. */
  resetDemo() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore; the in-memory reset below still applies.
    }
    const signedIn = getSnapshot().adminSignedIn;
    state = { ...initialState(), adminSignedIn: signedIn };
    emit();
  },
};

export function useDemoState(): DemoState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

const noopSubscribe = () => () => {};

/** False during server render and hydration, true once running in the browser. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}
