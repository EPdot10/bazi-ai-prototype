import { calculateBaziChart } from '@/lib/bazi/calculate';
import type { ChartSummary, Profile } from '@/lib/profile';
import { toBirthProfile } from '@/lib/profile';

const ZODIAC: Record<string, string> = {
  子: 'rat', 丑: 'ox', 寅: 'tiger', 卯: 'rabbit', 辰: 'dragon', 巳: 'snake',
  午: 'horse', 未: 'goat', 申: 'monkey', 酉: 'rooster', 戌: 'dog', 亥: 'pig',
};

export function summariseChart(profile: Profile): ChartSummary & {
  facts: ReturnType<typeof calculateBaziChart>;
} {
  const facts = calculateBaziChart(toBirthProfile(profile));
  return {
    pillars: facts.pillars,
    dayMaster: facts.dayMaster,
    dayMasterElement: facts.dayMasterElement,
    elementBalance: facts.elementBalance,
    seasonalStrength: facts.seasonalStrength,
    zodiac: ZODIAC[facts.pillars.year[1]] ?? 'unknown',
    facts,
  };
}

/** Compact, name-free chart context for AI prompts. */
export function aiChartContext(profile: Profile) {
  const { facts } = summariseChart(profile);
  return {
    label: profile.relation === 'self' ? 'the user' : `the user's ${profile.relation}`,
    pillars: facts.pillars,
    dayMaster: facts.dayMaster,
    dayMasterElement: facts.dayMasterElement,
    seasonalStrength: facts.seasonalStrength,
    elementBalance: facts.elementBalance,
    tenGods: facts.tenGods,
    structuralRelations: facts.structuralRelations,
    birthTimeConfidence: facts.birthTimeConfidence,
    nextYears: facts.futureSignals.slice(0, 4).map((signal) => ({
      year: signal.year,
      annualPillar: signal.annualPillar,
      themes: signal.themes,
      opportunities: signal.opportunities,
      risks: signal.risks,
    })),
  };
}
