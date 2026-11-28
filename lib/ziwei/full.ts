// Full Zi Wei Dou Shu chart via iztro, after the apparent-solar-time correction. Server only.
import { astro } from 'iztro';

import { adjustedSolar } from '@/lib/bazi/calculate';
import type { BirthProfile } from '@/lib/bazi/types';

export interface ZiweiStar {
  name: string;
  brightness: string;
  mutagen: string;
}

export interface ZiweiPalace {
  name: string;
  stem: string;
  branch: string;
  isLife: boolean;
  isBody: boolean;
  major: ZiweiStar[];
  minor: ZiweiStar[];
  adjective: string[];
  decadal: [number, number];
  currentDecadal: boolean;
  currentYear: boolean;
}

export interface ZiweiFullChart {
  timeKnown: boolean;
  gender: 'male' | 'female';
  fiveElementsClass: string;
  soulStar: string;
  bodyStar: string;
  chineseDate: string;
  lunarDate: string;
  zodiac: string;
  birthMutagens: Array<{ kind: string; star: string; palace: string }>;
  palaces: ZiweiPalace[];
  decadal: { palace: string; ganZhi: string; range: [number, number]; mutagens: Array<{ kind: string; star: string; palace: string }> } | null;
  yearly: { year: number; ganZhi: string; palace: string; mutagens: Array<{ kind: string; star: string; palace: string }> };
  solarAdjustmentMinutes: number;
}

const MUTAGEN_KINDS = ['化禄', '化权', '化科', '化忌'];
const MUTAGEN_SHORT: Record<string, string> = { 禄: '化禄', 权: '化权', 科: '化科', 忌: '化忌' };

function timeIndex(hour: number) {
  if (hour === 23) return 12; // late Zi hour
  return Math.floor((hour + 1) / 2);
}

export function calculateZiweiFull(profile: BirthProfile, gender: 'male' | 'female', now = new Date()): ZiweiFullChart {
  const timeKnown = profile.birthTimeConfidence !== 'unknown' && Boolean(profile.birthTime);
  const { adjusted, adjustmentMinutes } = adjustedSolar(profile);
  const hour = timeKnown ? adjusted.hour : 12;
  const date = `${adjusted.year}-${adjusted.month}-${adjusted.day}`;
  const chart = astro.bySolar(date, timeIndex(hour), gender === 'male' ? '男' : '女', true, 'zh-CN');
  const horoscope = chart.horoscope(now);

  const starIn = new Map<string, string>();
  for (const p of chart.palaces) for (const s of [...p.majorStars, ...p.minorStars]) starIn.set(s.name, p.name);
  const flights = (stars: string[]) => stars.map((star, i) => ({ kind: MUTAGEN_KINDS[i], star, palace: starIn.get(star) ?? '' }));

  const decadalIndex = horoscope.decadal.index;
  const yearlyIndex = horoscope.yearly.index;
  const palaces: ZiweiPalace[] = chart.palaces.map((p, i) => ({
    name: p.name === '仆役' ? '交友' : p.name,
    stem: p.heavenlyStem,
    branch: p.earthlyBranch,
    isLife: p.name === '命宫',
    isBody: p.isBodyPalace,
    major: p.majorStars.map((s) => ({ name: s.name, brightness: s.brightness ?? '', mutagen: s.mutagen ? MUTAGEN_SHORT[s.mutagen] ?? s.mutagen : '' })),
    minor: p.minorStars.map((s) => ({ name: s.name, brightness: s.brightness ?? '', mutagen: s.mutagen ? MUTAGEN_SHORT[s.mutagen] ?? s.mutagen : '' })),
    adjective: p.adjectiveStars.map((s) => s.name),
    decadal: [p.decadal.range[0], p.decadal.range[1]],
    currentDecadal: i === decadalIndex,
    currentYear: i === yearlyIndex,
  }));
  const birthMutagens = palaces.flatMap((p) => [...p.major, ...p.minor].filter((s) => s.mutagen).map((s) => ({ kind: s.mutagen, star: s.name, palace: p.name })));
  const decadalPalace = palaces[decadalIndex];
  const yearlyPalace = palaces[yearlyIndex];
  const age = now.getFullYear() - Number(profile.birthDate.slice(0, 4)) + 1;
  const decadalValid = decadalPalace && age >= decadalPalace.decadal[0];

  return {
    timeKnown,
    gender,
    fiveElementsClass: chart.fiveElementsClass,
    soulStar: chart.soul,
    bodyStar: chart.body,
    chineseDate: chart.chineseDate,
    lunarDate: chart.lunarDate,
    zodiac: chart.zodiac,
    birthMutagens,
    palaces,
    decadal: decadalValid
      ? {
          palace: decadalPalace.name,
          ganZhi: `${horoscope.decadal.heavenlyStem}${horoscope.decadal.earthlyBranch}`,
          range: decadalPalace.decadal,
          mutagens: flights(horoscope.decadal.mutagen),
        }
      : null,
    yearly: {
      year: now.getFullYear(),
      ganZhi: `${horoscope.yearly.heavenlyStem}${horoscope.yearly.earthlyBranch}`,
      palace: yearlyPalace?.name ?? '',
      mutagens: flights(horoscope.yearly.mutagen),
    },
    solarAdjustmentMinutes: adjustmentMinutes,
  };
}

/** Compact, name-free facts for prompts. */
export function ziweiFacts(chart: ZiweiFullChart) {
  const show = (s: ZiweiStar) => `${s.name}${s.brightness ? `(${s.brightness})` : ''}${s.mutagen ? `[${s.mutagen}]` : ''}`;
  return {
    birthTimeKnown: chart.timeKnown,
    fiveElementsClass: chart.fiveElementsClass,
    lifeMaster: chart.soulStar,
    bodyMaster: chart.bodyStar,
    birthFourTransformations: chart.birthMutagens.map((m) => `${m.star}${m.kind} in ${m.palace}`),
    palaces: chart.palaces.map((p) => ({
      palace: `${p.name}${p.isBody ? '(身宫)' : ''}`,
      ganZhi: `${p.stem}${p.branch}`,
      majorStars: p.major.length ? p.major.map(show) : ['无主星（借对宫）'],
      supportingStars: p.minor.map(show),
      minorStars: p.adjective.slice(0, 6),
      decadeAges: `${p.decadal[0]}-${p.decadal[1]}`,
    })),
    currentDecade: chart.decadal
      ? `${chart.decadal.palace} ${chart.decadal.ganZhi} ages ${chart.decadal.range[0]}-${chart.decadal.range[1]}; decade transformations: ${chart.decadal.mutagens.map((m) => `${m.star}${m.kind}→${m.palace}`).join(', ')}`
      : 'before first decade',
    currentYear: `${chart.yearly.year} ${chart.yearly.ganZhi}, year palace ${chart.yearly.palace}; year transformations: ${chart.yearly.mutagens.map((m) => `${m.star}${m.kind}→${m.palace}`).join(', ')}`,
  };
}
