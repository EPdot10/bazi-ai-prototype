import type { BirthProfile, BirthTimeConfidence } from '@/lib/bazi/types';

export type Relation =
  | 'self'
  | 'partner'
  | 'family'
  | 'friend'
  | 'colleague'
  | 'other';

export interface SavedPlace {
  label: string;
  latitude: number;
  longitude: number;
  ianaTimeZone: string;
}

/** A person in the user's chart library. Stored locally or in D1. */
export interface Profile {
  id: string;
  name: string;
  relation: Relation;
  birthDate: string;
  birthTime?: string;
  timeConfidence: BirthTimeConfidence;
  gender?: 'male' | 'female' | 'undisclosed';
  place: SavedPlace;
  createdAt: number;
  updatedAt: number;
}

export interface ChartSummary {
  pillars: { year: string; month: string; day: string; hour?: string };
  dayMaster: string;
  dayMasterElement: 'wood' | 'fire' | 'earth' | 'metal' | 'water';
  elementBalance: Record<'wood' | 'fire' | 'earth' | 'metal' | 'water', number>;
  seasonalStrength: 'supported' | 'balanced' | 'challenged';
  zodiac: string;
}

const RELATIONS = new Set<Relation>([
  'self',
  'partner',
  'family',
  'friend',
  'colleague',
  'other',
]);
const CONFIDENCE = new Set<BirthTimeConfidence>(['exact', 'approximate', 'unknown']);

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/** Validates untrusted JSON into a profile-shaped object, or returns null. */
export function parseProfile(value: unknown): Profile | null {
  if (!value || typeof value !== 'object') return null;
  const v = value as Record<string, unknown>;
  const place = v.place as Record<string, unknown> | undefined;
  if (
    typeof v.birthDate !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(v.birthDate) ||
    !CONFIDENCE.has(v.timeConfidence as BirthTimeConfidence) ||
    !place ||
    typeof place.label !== 'string' ||
    !isFiniteNumber(place.latitude) ||
    !isFiniteNumber(place.longitude) ||
    typeof place.ianaTimeZone !== 'string'
  ) {
    return null;
  }
  const year = Number(v.birthDate.slice(0, 4));
  if (year < 1900 || year > 2100) return null;
  const birthTime =
    typeof v.birthTime === 'string' && /^\d{2}:\d{2}$/.test(v.birthTime)
      ? v.birthTime
      : undefined;
  const now = Date.now();
  return {
    id:
      typeof v.id === 'string' && /^[a-zA-Z0-9_-]{6,64}$/.test(v.id)
        ? v.id
        : crypto.randomUUID(),
    name:
      typeof v.name === 'string' && v.name.trim()
        ? v.name.trim().slice(0, 40)
        : 'Someone',
    relation: RELATIONS.has(v.relation as Relation) ? (v.relation as Relation) : 'other',
    birthDate: v.birthDate,
    birthTime: v.timeConfidence === 'unknown' ? undefined : birthTime,
    timeConfidence: v.timeConfidence as BirthTimeConfidence,
    gender:
      v.gender === 'male' || v.gender === 'female' ? v.gender : 'undisclosed',
    place: {
      label: place.label.slice(0, 160),
      latitude: place.latitude,
      longitude: place.longitude,
      ianaTimeZone: place.ianaTimeZone.slice(0, 64),
    },
    createdAt: isFiniteNumber(v.createdAt) ? v.createdAt : now,
    updatedAt: isFiniteNumber(v.updatedAt) ? v.updatedAt : now,
  };
}

export function toBirthProfile(profile: Profile): BirthProfile {
  return {
    birthDate: profile.birthDate,
    birthTime: profile.birthTime ?? (profile.timeConfidence === 'unknown' ? undefined : '12:00'),
    birthTimeConfidence: profile.timeConfidence,
    birthPlace: profile.place,
  };
}
