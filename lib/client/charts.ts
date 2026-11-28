'use client';

import type { FullBaziChart } from '@/lib/bazi/full';
import type { Profile } from '@/lib/profile';

const cache = new Map<string, FullBaziChart>();

export function chartKey(profile: Profile) {
  return [profile.birthDate, profile.birthTime, profile.timeConfidence, profile.gender, profile.place.latitude, profile.place.longitude].join('|');
}

/** Full BaZi chart for a profile, cached per birth details. */
export async function loadFullChart(profile: Profile) {
  const key = chartKey(profile);
  const hit = cache.get(key);
  if (hit) return hit;
  const response = await fetch('/api/bazi/chart', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(profile) });
  const body = (await response.json()) as { chart?: FullBaziChart; error?: string };
  if (!body.chart) throw new Error(body.error ?? 'Chart failed');
  cache.set(key, body.chart);
  return body.chart;
}
