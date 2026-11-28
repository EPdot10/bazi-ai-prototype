import { callDeepSeekJson } from '@/lib/deepseek';
import { computeMatch } from '@/lib/match';
import type { Profile } from '@/lib/profile';
import { summariseChart } from '@/lib/server/chart';

export function deterministicMatch(a: Profile, b: Profile, locale: 'en' | 'zh') {
  const ca = summariseChart(a);
  const cb = summariseChart(b);
  const result = computeMatch(
    { name: a.name, pillars: ca.pillars, dayMaster: ca.dayMaster, elementBalance: ca.elementBalance },
    { name: b.name, pillars: cb.pillars, dayMaster: cb.dayMaster, elementBalance: cb.elementBalance },
    locale,
  );
  const strip = ({ facts: _facts, ...rest }: ReturnType<typeof summariseChart>) => rest;
  return { a: { name: a.name, chart: strip(ca) }, b: { name: b.name, chart: strip(cb) }, ...result };
}

export async function matchNarrative(
  match: ReturnType<typeof deterministicMatch>,
  relationship: string,
  locale: 'en' | 'zh',
) {
  const result = (await callDeepSeekJson({
    maxTokens: 900,
    system: `You write the short narrative for a BaZi compatibility view. The server already computed every chart fact and the compatibility factors; never invent other factors or change them. Treat compatibility as a cultural reflection tool, not a verdict on whether two people should be together. Never predict break-ups, cheating, marriage, pregnancy or fate. The relationship type may be romantic, friendship, family or work: adapt the language to it. Refer to people as "Person A" and "Person B" only; the client substitutes names. Lead with plain language and keep Chinese terms out of the visible fields. Return JSON with string keys: headline (max 12 words), story (2-3 sentences on how the two rhythms meet), bestTogether (one concrete situation where they shine), watchFor (one specific friction and how it tends to show up), tryThis (one small, practical habit). Write every value in ${locale === 'zh' ? 'Simplified Chinese' : 'English'}.`,
    user: {
      relationship,
      personA: { dayMaster: match.a.chart.dayMaster, element: match.a.chart.dayMasterElement, elementBalance: match.a.chart.elementBalance, pillars: match.a.chart.pillars },
      personB: { dayMaster: match.b.chart.dayMaster, element: match.b.chart.dayMasterElement, elementBalance: match.b.chart.elementBalance, pillars: match.b.chart.pillars },
      factors: match.factors.map((f) => ({ tone: f.tone, title: f.title, basis: f.basis })),
      dimensions: match.dimensions,
    },
  })) as Record<string, unknown>;
  const pick = (key: string) => (typeof result[key] === 'string' ? (result[key] as string).slice(0, 600) : '');
  return {
    headline: pick('headline'),
    story: pick('story'),
    bestTogether: pick('bestTogether'),
    watchFor: pick('watchFor'),
    tryThis: pick('tryThis'),
  };
}
