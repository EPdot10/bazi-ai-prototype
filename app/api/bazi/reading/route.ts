import { callDeepSeekJson } from '@/lib/deepseek';
import { parseProfile } from '@/lib/profile';
import type { BaziReading, ReasoningStep } from '@/lib/records';
import { jsonWithRequestId, readJsonBody, requestId, rateLimitsEnabled, withinRateLimit } from '@/lib/request-guard';
import { baziFacts, REASONING_RULES } from '@/lib/server/bazi-context';

const SECTION_IDS = ['pattern', 'character', 'career', 'wealth', 'love', 'luck'] as const;

function cleanSteps(value: unknown): ReasoningStep[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 4).flatMap((s) => {
    if (!s || typeof s !== 'object') return [];
    const r = s as Record<string, unknown>;
    const text = (k: string) => (typeof r[k] === 'string' ? (r[k] as string).slice(0, 400) : '');
    const terms = Array.isArray(r.terms) ? r.terms.filter((t): t is string => typeof t === 'string').slice(0, 6) : [];
    return text('basis') ? [{ basis: text('basis'), rule: text('rule'), meaning: text('meaning'), terms }] : [];
  });
}

export async function POST(request: Request) {
  const id = requestId();
  if (rateLimitsEnabled() && !withinRateLimit(request, 'bazi-reading', 6, 10 * 60_000)) {
    return jsonWithRequestId({ error: 'Too many readings. Please wait a few minutes.' }, id, 429);
  }
  try {
    const body = await readJsonBody<{ profile?: unknown; locale?: string }>(request, 4_096);
    const profile = parseProfile(body.profile);
    if (!profile) return jsonWithRequestId({ error: 'Invalid birth details.' }, id, 400);
    const locale = body.locale === 'zh' ? 'zh' : 'en';
    const raw = (await callDeepSeekJson({
      maxTokens: 4_200,
      temperature: 0.5,
      system: `You are MING's BaZi analyst writing for people who may not read Chinese. Produce a structured, professional reading from server-calculated facts, showing your reasoning like a careful practitioner.

${REASONING_RULES}

OUTPUT JSON keys:
- headline: max 14 words, the single most useful insight.
- overview: 3-4 sentences: the overall structure (Day Master strength in season, dominant ten gods, element balance) and what it means in everyday terms.
- sections: array of exactly 6 objects in this order with ids ${SECTION_IDS.join(', ')}: pattern (格局与喜忌: how the chart is structured, which elements help or strain it, framed as tendencies), character, career, wealth, love (romance and partnership, no assumptions about status or orientation), luck (current luck pillar and the coming years from the facts). Each object: id, title (short), conclusion (2-3 plain sentences), reasoning (2-3 steps), action (one concrete suggestion).
- limits: one sentence on what this reading cannot know (e.g. unknown birth hour, cultural lens not prediction).
- summary: 4-6 compact sentences capturing the key conclusions with their chart basis, written for another AI to use as memory later. English only.
Write every user-facing value in ${locale === 'zh' ? 'Simplified Chinese' : 'English (keep Chinese terms in the basis with a short English gloss)'}.`,
      user: { facts: baziFacts(profile), readingDate: new Date().toISOString().slice(0, 10) },
    })) as Record<string, unknown>;
    const text = (v: unknown, n = 1_200) => (typeof v === 'string' ? v.slice(0, n) : '');
    const sections = Array.isArray(raw.sections)
      ? raw.sections.slice(0, 6).flatMap((s, index) => {
          if (!s || typeof s !== 'object') return [];
          const r = s as Record<string, unknown>;
          return [{
            id: typeof r.id === 'string' ? r.id : SECTION_IDS[index] ?? `s${index}`,
            title: text(r.title, 60),
            conclusion: text(r.conclusion),
            reasoning: cleanSteps(r.reasoning),
            action: text(r.action, 400),
          }];
        })
      : [];
    if (!sections.length) throw new Error('empty reading');
    const reading: BaziReading = {
      headline: text(raw.headline, 200),
      overview: text(raw.overview, 1_500),
      sections,
      limits: text(raw.limits, 400),
      summary: text(raw.summary, 1_500),
    };
    return jsonWithRequestId({ reading }, id);
  } catch (error) {
    console.error('bazi reading failed', error);
    return jsonWithRequestId({ error: 'The reading could not be written just now. Please try again.' }, id, 502);
  }
}
