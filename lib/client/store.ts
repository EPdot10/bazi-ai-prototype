'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';

import type { ChartSummary, Profile } from '@/lib/profile';

export type Locale = 'en' | 'zh';

const PROFILES_KEY = 'ming:profiles:v1';
const LOCALE_KEY = 'ming:locale';
const CHART_CACHE_KEY = 'ming:charts:v1';

type Listener = () => void;
const listeners = new Set<Listener>();
function emit() {
  for (const listener of listeners) listener();
}
function subscribe(listener: Listener) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === PROFILES_KEY || event.key === LOCALE_KEY || event.key === 'ming:records:v1') listener();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

function safeGet(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function safeSet(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage can be blocked (private mode). In-memory state still works.
  }
}

/* ---------------- Locale ---------------- */

let localeOverride: Locale | null = null;

function readLocale(): Locale {
  if (localeOverride) return localeOverride;
  const fromUrl = new URLSearchParams(window.location.search).get('lang');
  if (fromUrl === 'zh' || fromUrl === 'en') return fromUrl;
  const saved = safeGet(LOCALE_KEY);
  if (saved === 'zh' || saved === 'en') return saved;
  return navigator.language?.toLowerCase().startsWith('zh') ? 'zh' : 'en';
}

export function useLocale(): [Locale, (locale: Locale) => void] {
  const locale = useSyncExternalStore(subscribe, readLocale, () => 'en' as Locale);
  const setLocale = useCallback((next: Locale) => {
    localeOverride = next;
    safeSet(LOCALE_KEY, next);
    document.documentElement.lang = next === 'zh' ? 'zh-Hans' : 'en';
    emit();
  }, []);
  return [locale, setLocale];
}

/* ---------------- Session ---------------- */

export interface SessionState {
  loading: boolean;
  user: { email: string; username: string } | null;
  authEnabled: boolean;
  usage: { remaining: number; limit: number } | null;
}

let sessionCache: SessionState = { loading: true, user: null, authEnabled: true, usage: null };
let sessionRequest: Promise<void> | null = null;
const sessionListeners = new Set<Listener>();
function emitSession() {
  for (const listener of sessionListeners) listener();
}

export function refreshSession() {
  sessionRequest = fetch('/api/me', { credentials: 'same-origin' })
    .then((response) => response.json() as Promise<{ user: SessionState['user']; authEnabled?: boolean; usage?: SessionState['usage'] }>)
    .then((body) => {
      sessionCache = { loading: false, user: body.user, authEnabled: body.authEnabled !== false, usage: body.usage ?? null };
    })
    .catch(() => {
      sessionCache = { ...sessionCache, loading: false };
    })
    .finally(emitSession);
  return sessionRequest;
}

export function setUsageRemaining(remaining: number, limit: number) {
  sessionCache = { ...sessionCache, usage: { remaining, limit } };
  emitSession();
}

export function useSession() {
  const state = useSyncExternalStore(
    (listener) => {
      sessionListeners.add(listener);
      return () => sessionListeners.delete(listener);
    },
    () => sessionCache,
    () => sessionCache,
  );
  useEffect(() => {
    if (!sessionRequest) void refreshSession();
  }, []);
  return state;
}

export async function signOut() {
  await fetch('/api/auth/logout', { method: 'POST' });
  sessionCache = { ...sessionCache, loading: false, user: null };
  emitSession();
}

/** After sign-in or sign-up: refresh session, then merge local data into the account. */
export async function afterSignIn() {
  await refreshSession();
  await Promise.all([profilesCollection.sync(), recordsCollection.sync()]);
}

/* ---------------- Synced collections (local first, cloud when signed in) ---------------- */

interface Item {
  id: string;
  updatedAt: number;
  createdAt: number;
}

function createCollection<T extends Item>(storageKey: string, endpoint: string, listKey: string) {
  let cache: T[] | null = null;
  let raw: string | null = null;
  const empty: T[] = [];

  function read(): T[] {
    const current = safeGet(storageKey);
    if (current === raw && cache) return cache;
    raw = current;
    try {
      const parsed = current ? (JSON.parse(current) as T[]) : [];
      cache = Array.isArray(parsed) ? parsed : [];
    } catch {
      cache = [];
    }
    return cache;
  }

  function write(items: T[]) {
    const next = JSON.stringify(items);
    raw = next;
    cache = items;
    safeSet(storageKey, next);
    emit();
  }

  async function push(items: T[]) {
    if (!sessionCache.user || !items.length) return;
    try {
      await fetch(endpoint, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [listKey]: items }),
      });
    } catch {
      // Local copy stays; the next sync retries.
    }
  }

  async function sync() {
    if (!sessionCache.user) return;
    try {
      const response = await fetch(endpoint);
      if (!response.ok) return;
      const body = (await response.json()) as Record<string, T[]>;
      const merged = new Map<string, T>();
      for (const item of [...(body[listKey] ?? []), ...read()]) {
        const existing = merged.get(item.id);
        if (!existing || existing.updatedAt < item.updatedAt) merged.set(item.id, item);
      }
      const list = [...merged.values()].sort((a, b) => a.createdAt - b.createdAt);
      write(list);
      for (let i = 0; i < list.length; i += 40) await push(list.slice(i, i + 40));
    } catch {
      // Offline: keep local data.
    }
  }

  function upsert(item: T) {
    const next = { ...item, updatedAt: Date.now() };
    const list = [...read()];
    const index = list.findIndex((x) => x.id === next.id);
    if (index >= 0) list[index] = next;
    else list.push(next);
    write(list);
    void push([next]);
    return next;
  }

  function remove(id: string) {
    write(read().filter((x) => x.id !== id));
    if (sessionCache.user) void fetch(`${endpoint}?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
  }

  function useItems() {
    return useSyncExternalStore(subscribe, read, () => empty);
  }

  return { read, write, upsert, remove, sync, useItems };
}

export const profilesCollection = createCollection<Profile>(PROFILES_KEY, '/api/profiles', 'profiles');

export function useProfiles() {
  const profiles = profilesCollection.useItems();
  const self = profiles.find((profile) => profile.relation === 'self') ?? null;

  const save = useCallback((profile: Profile) => {
    if (profile.relation === 'self') {
      // Only one "me": demote any previous self profile.
      for (const item of profilesCollection.read()) {
        if (item.relation === 'self' && item.id !== profile.id) profilesCollection.upsert({ ...item, relation: 'other' });
      }
    }
    return profilesCollection.upsert(profile);
  }, []);

  const remove = useCallback((id: string) => profilesCollection.remove(id), []);

  return { profiles, self, save, remove };
}

/* ---------------- Records (readings + follow-up threads) ---------------- */

export type { MingRecord } from '@/lib/records';
import { recordMemory, type MingRecord } from '@/lib/records';

export const recordsCollection = createCollection<MingRecord>('ming:records:v1', '/api/records', 'records');

/** Name-free memory of earlier readings for the AI. Excludes the record being written. */
export function recordMemoryFor(profileIds: string[], module?: string) {
  const records = recordsCollection.read().filter((r) => !(module && r.module === module && r.profileId && profileIds.includes(r.profileId)));
  return recordMemory(records, profileIds);
}

export function useRecords() {
  return recordsCollection.useItems();
}

/** Kept for the account page: merges local profiles into a signed-in account. */
export async function syncProfilesWithServer() {
  await Promise.all([profilesCollection.sync(), recordsCollection.sync()]);
}

/* ---------------- Chart summaries ---------------- */

const chartMemory = new Map<string, ChartSummary>();

function chartKey(profile: Profile) {
  return [profile.birthDate, profile.birthTime ?? '', profile.timeConfidence, profile.place.latitude, profile.place.longitude].join('|');
}

export async function fetchChart(profile: Profile): Promise<ChartSummary> {
  const key = chartKey(profile);
  const cached = chartMemory.get(key);
  if (cached) return cached;
  try {
    const stored = JSON.parse(safeGet(CHART_CACHE_KEY) ?? '{}') as Record<string, ChartSummary>;
    if (stored[key]) {
      chartMemory.set(key, stored[key]);
      return stored[key];
    }
  } catch {
    // ignore malformed cache
  }
  const response = await fetch('/api/chart', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(profile),
  });
  const body = (await response.json()) as { chart?: ChartSummary; error?: string };
  if (!response.ok || !body.chart) throw new Error(body.error ?? 'Could not calculate the chart.');
  chartMemory.set(key, body.chart);
  try {
    const stored = JSON.parse(safeGet(CHART_CACHE_KEY) ?? '{}') as Record<string, ChartSummary>;
    stored[key] = body.chart;
    safeSet(CHART_CACHE_KEY, JSON.stringify(stored));
  } catch {
    // cache is optional
  }
  return body.chart;
}

export function useChart(profile: Profile | null) {
  const [state, setState] = useState<{ chart: ChartSummary | null; error: string | null }>({ chart: null, error: null });
  const key = profile ? chartKey(profile) : '';
  useEffect(() => {
    if (!profile) return;
    let cancelled = false;
    fetchChart(profile)
      .then((chart) => !cancelled && setState({ chart, error: null }))
      .catch((error: Error) => !cancelled && setState({ chart: null, error: error.message }));
    return () => {
      cancelled = true;
    };
  }, [profile, key]);
  return profile ? state : { chart: null, error: null };
}

export function todayIso(timeZone?: string) {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}
