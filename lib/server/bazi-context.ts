import { calculateFullBazi } from '@/lib/bazi/full';
import type { Profile } from '@/lib/profile';
import { toBirthProfile } from '@/lib/profile';
import { calculateBaziChart } from '@/lib/bazi/calculate';

export function fullChartFor(profile: Profile) {
  return calculateFullBazi(toBirthProfile(profile), profile.gender);
}

/** Name-free chart facts for prompts: what the server calculated, nothing invented. */
export function baziFacts(profile: Profile) {
  const full = fullChartFor(profile);
  const base = calculateBaziChart(toBirthProfile(profile));
  return {
    person: profile.relation === 'self' ? 'the user' : `the user's ${profile.relation}`,
    birthYear: Number(profile.birthDate.slice(0, 4)),
    gender: profile.gender ?? 'undisclosed',
    birthTimeKnown: full.timeKnown,
    dayMaster: full.dayMaster,
    dayMasterElement: full.dayMasterElement,
    seasonalStrength: full.seasonalStrength,
    elementBalanceVisible: full.elementBalance,
    pillars: full.pillars.map((p) => ({
      pillar: p.key,
      ganZhi: p.ganZhi,
      stemTenGod: p.stemGod,
      hiddenStems: p.hidden.map((h) => `${h.stem}(${h.god})`),
      naYin: p.naYin,
      lifeStage: p.lifeStage,
      symbolicStars: p.shenSha,
      inVoid: p.voidBranch,
    })),
    voidBranches: full.voidBranches,
    mingGong: full.mingGong,
    structuralRelations: base.structuralRelations,
    currentLuckPillar: full.luck?.pillars.find((l) => l.current) ?? null,
    luckPillars: full.luck?.pillars.map((l) => `${l.ganZhi} age ${l.startAge}-${l.startAge + 9} (${l.stemGod}/${l.branchGod})`) ?? 'not calculated (gender not given)',
    comingYears: full.years.map((y) => `${y.year} ${y.ganZhi} (${y.stemGod}/${y.branchGod}) age ${y.age}`),
  };
}

export const REASONING_RULES = `REASONING CHAIN FORMAT
Every claim must be traceable. A reasoning step has: basis (the exact chart fact, quoting the Chinese term, e.g. "月干透出七杀 庚"), rule (the traditional meaning of that fact in one short sentence), meaning (what it suggests for this person in everyday language, conditional). "terms" lists the Chinese technical terms used in the step exactly as written in the facts (e.g. ["七杀","月德贵人"]) so the app can make them tappable.
Use only supplied facts. Never invent stars, pillars, luck pillars or events. If the birth time is unknown, do not use the hour pillar.
Balanced and honest: name strengths and frictions. No flattery, no fear. Everything about the future is conditional. Never predict death, illness, pregnancy, divorce, specific dates when a person will act, legal outcomes, exam results or investment returns. Never sell remedies. For health, legal, money or safety matters give general reflection and suggest a qualified professional.`;
