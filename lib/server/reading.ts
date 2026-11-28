// Shared structured-reading writer used by every module.
import { callDeepSeekJson } from '@/lib/deepseek';
import type { BaziReading, ReasoningStep } from '@/lib/records';
import { REASONING_RULES } from '@/lib/server/bazi-context';

export function cleanSteps(value: unknown, max = 4): ReasoningStep[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, max).flatMap((s) => {
    if (!s || typeof s !== 'object') return [];
    const r = s as Record<string, unknown>;
    const text = (k: string) => (typeof r[k] === 'string' ? (r[k] as string).slice(0, 400) : '');
    const terms = Array.isArray(r.terms) ? r.terms.filter((t): t is string => typeof t === 'string').slice(0, 6).map((t) => t.slice(0, 12)) : [];
    return text('basis') ? [{ basis: text('basis'), rule: text('rule'), meaning: text('meaning'), terms }] : [];
  });
}

export function cleanReading(raw: Record<string, unknown>, sectionIds: string[]): BaziReading {
  const text = (v: unknown, n = 1_200) => (typeof v === 'string' ? v.slice(0, n) : '');
  const sections = Array.isArray(raw.sections)
    ? raw.sections.slice(0, sectionIds.length).flatMap((s, index) => {
        if (!s || typeof s !== 'object') return [];
        const r = s as Record<string, unknown>;
        return [{
          id: typeof r.id === 'string' && sectionIds.includes(r.id) ? r.id : sectionIds[index] ?? `s${index}`,
          title: text(r.title, 60),
          conclusion: text(r.conclusion, 1_500),
          reasoning: cleanSteps(r.reasoning),
          action: text(r.action, 900),
        }];
      })
    : [];
  if (!sections.length) throw new Error('empty reading');
  return {
    headline: text(raw.headline, 200),
    overview: text(raw.overview, 1_500),
    sections,
    limits: text(raw.limits, 400),
    summary: text(raw.summary, 1_500),
  };
}

export async function writeReading(options: {
  role: string;
  sections: Array<{ id: string; brief: string }>;
  extra: string;
  locale: 'en' | 'zh';
  facts: unknown;
  memory?: unknown;
  maxTokens?: number;
}) {
  try {
    return await writeOnce(options);
  } catch (error) {
    // One retry: occasional malformed or empty JSON from the model.
    if (error instanceof Error && error.message.includes('not configured')) throw error;
    console.warn('reading retry', error);
    return writeOnce(options);
  }
}

async function writeOnce(options: Parameters<typeof writeReading>[0]) {
  const ids = options.sections.map((s) => s.id);
  const raw = (await callDeepSeekJson({
    maxTokens: options.maxTokens ?? 4_200,
    temperature: 0.5,
    system: `You are ${options.role}
You write a structured reading from server-calculated facts and show your reasoning like a careful practitioner.

${REASONING_RULES}
${options.extra}
"memory" (if present) summarises the user's earlier readings in other modules, their ratings of past-year checks and their questions. Use it to connect findings across systems ("与八字一致" / "consistent with your BaZi") and never contradict it silently. Never mention names.

OUTPUT JSON keys:
- headline: max 16 words, the single most useful insight.
- overview: 3-4 sentences on the overall picture in everyday language.
- sections: array of exactly ${ids.length} objects in this order: ${options.sections.map((s) => s.brief).join('; ')}. Each object: id (one of ${ids.join(', ')}), title (short), conclusion (2-3 plain sentences), reasoning (2-3 steps: basis, rule, meaning, terms), action (one concrete suggestion).
- limits: one sentence on what this reading cannot know.
- summary: 4-6 compact sentences with the key conclusions and their basis, written for another AI to use as memory. English only.
Write every user-facing value in ${options.locale === 'zh' ? 'Simplified Chinese' : 'English (keep Chinese terms in the basis with a short English gloss)'}.`,
    user: { facts: options.facts, memory: options.memory ? JSON.stringify(options.memory).slice(0, 10_000) : undefined, readingDate: new Date().toISOString().slice(0, 10) },
  })) as Record<string, unknown>;
  return cleanReading(raw, ids);
}
