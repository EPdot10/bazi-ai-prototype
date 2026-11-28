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
    if (event.key === PROFILES_KEY || event.key === LOCALE_KEY) listener();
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
  user: { email: string } | null;
  /** False until an email provider is configured; login UI stays hidden. */
  authEnabled: boolean;
}

let sessionCache: SessionState = { loading: true, user: null, authEnabled: false };
let sessionRequest: Promise<void> | null = null;
const sessionListeners = new Set<Listener>();

export function refreshSession() {
  sessionRequest = fetch('/api/me', { credentials: 'same-origin' })
    .then((response) => response.json() as Promise<{ user: { email: string } | null; authEnabled?: boolean }>)
    .then((body) => {
      sessionCache = { loading: false, user: body.user, authEnabled: Boolean(body.authEnabled) };
    })
    .catch(() => {
      sessionCache = { loading: false, user: null, authEnabled: false };
    })
    .finally(() => {
      for (const listener of sessionListeners) listener();
    });
  return sessionRequest;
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
  for (const listener of sessionListeners) listener();
}

/* ---------------- Profiles ---------------- */

let profilesCache: Profile[] | null = null;
let profilesRaw: string | null = null;
const EMPTY: Profile[] = [];

function readProfiles(): Profile[] {
  const raw = safeGet(PROFILES_KEY);
  if (raw === profilesRaw && profilesCache) return profilesCache;
  profilesRaw = raw;
  try {
    const parsed = raw ? (JSON.parse(raw) as Profile[]) : [];
    profilesCache = Array.isArray(parsed) ? parsed : [];
  } catch {
    profilesCache = [];
  }
  return profilesCache;
}

function writeProfiles(profiles: Profile[]) {
  const raw = JSON.stringify(profiles);
  profilesRaw = raw;
  profilesCache = profiles;
  safeSet(PROFILES_KEY, raw);
  emit();
}

async function pushToServer(profiles: Profile[]) {
  if (!sessionCache.user) return;
  try {
    await fetch('/api/profiles', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profiles }),
    });
  } catch {
    // Local copy stays authoritative until the next successful sync.
  }
}

/** Merges local and server profiles after sign-in (newest edit wins). */
export async function syncProfilesWithServer() {
  if (!sessionCache.user) return;
  try {
    const response = await fetch('/api/profiles');
    if (!response.ok) return;
    const body = (await response.json()) as { profiles: Profile[] };
    const merged = new Map<string, Profile>();
    for (const profile of [...body.profiles, ...readProfiles()]) {
      const existing = merged.get(profile.id);
      if (!existing || existing.updatedAt < profile.updatedAt) merged.set(profile.id, profile);
    }
    const list = [...merged.values()].sort((a, b) => a.createdAt - b.createdAt);
    writeProfiles(list);
    await pushToServer(list);
  } catch {
    // Offline or not migrated yet; keep local data.
  }
}

export function useProfiles() {
  const profiles = useSyncExternalStore(subscribe, readProfiles, () => EMPTY);
  const self = profiles.find((profile) => profile.relation === 'self') ?? null;

  const save = useCallback((profile: Profile) => {
    const list = readProfiles();
    const next = { ...profile, updatedAt: Date.now() };
    let updated: Profile[];
    if (next.relation === 'self') {
      // Only one "me": demote any previous self profile.
      updated = list.map((item) =>
        item.relation === 'self' && item.id !== next.id ? { ...item, relation: 'other' as const } : item,
      );
    } else {
      updated = [...list];
    }
    const index = updated.findIndex((item) => item.id === next.id);
    if (index >= 0) updated[index] = next;
    else updated.push(next);
    writeProfiles(updated);
    void pushToServer([next]);
    return next;
  }, []);

  const remove = useCallback((id: string) => {
    writeProfiles(readProfiles().filter((item) => item.id !== id));
    if (sessionCache.user) void fetch(`/api/profiles?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
  }, []);

  return { profiles, self, save, remove };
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
