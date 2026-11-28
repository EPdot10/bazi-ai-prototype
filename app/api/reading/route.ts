import { parseProfile } from '@/lib/profile';
import type { ModuleInput } from '@/lib/records';
import { jsonWithRequestId, readJsonBody, requestId, rateLimitsEnabled, withinRateLimit } from '@/lib/request-guard';
import { needsCrisisSupport } from '@/lib/safety';
import { baziFacts } from '@/lib/server/bazi-context';
import {
  findFacts,
  findInputValid,
  liuyaoFacts,
  liuyaoInputValid,
  LOVE_SECTIONS,
  loveFacts,
  MODULE_SPECS,
  READING_MODULES,
  type ReadingModule,
  zodiacFacts,
  ziweiChartFor,
} from '@/lib/server/modules';
import { writeReading } from '@/lib/server/reading';
import { ziweiFacts } from '@/lib/ziwei/full';

/** Structured AI reading for zodiac, Zi Wei, love, Six Yao, finding and the cross-system synthesis. */
export async function POST(request: Request) {
  const id = requestId();
  if (rateLimitsEnabled() && !withinRateLimit(request, 'module-reading', 10, 10 * 60_000)) {
    return jsonWithRequestId({ error: 'Too many readings. Please wait a few minutes.' }, id, 429);
  }
  try {
    const body = await readJsonBody<{ module?: string; locale?: string; profiles?: unknown[]; input?: ModuleInput; memory?: unknown }>(request, 40_000);
    const mod = body.module as ReadingModule;
    if (!READING_MODULES.includes(mod)) return jsonWithRequestId({ error: 'Unknown module.' }, id, 400);
    const locale = body.locale === 'zh' ? 'zh' : 'en';
    const profiles = (body.profiles ?? []).slice(0, 2).map(parseProfile).filter((p) => p !== null);
    const input = body.input ?? {};
    const spec = MODULE_SPECS[mod];
    let sections = spec.sections;
    let facts: unknown;

    if (mod === 'liuyao' || mod === 'find') {
      const text = `${input.question ?? ''} ${input.item ?? ''} ${input.notes ?? ''}`;
      if (needsCrisisSupport(text)) return jsonWithRequestId({ error: 'crisis' }, id, 400);
      if (mod === 'liuyao' && !liuyaoInputValid(input)) return jsonWithRequestId({ error: 'Invalid cast.' }, id, 400);
      if (mod === 'find' && !findInputValid(input)) return jsonWithRequestId({ error: 'Describe the item.' }, id, 400);
      facts = mod === 'liuyao' ? liuyaoFacts(input) : findFacts(input);
    } else {
      const profile = profiles[0];
      if (!profile) return jsonWithRequestId({ error: 'Invalid birth details.' }, id, 400);
      if (mod === 'zodiac') facts = zodiacFacts(profile);
      if (mod === 'ziwei') {
        const chart = ziweiChartFor(profile);
        if (!chart) return jsonWithRequestId({ error: 'gender' }, id, 400);
        facts = { ziwei: ziweiFacts(chart), bazi: baziFacts(profile) };
      }
      if (mod === 'love') {
        const pair = profiles[1] ?? null;
        facts = loveFacts(profile, pair, (input.relationship ?? 'romantic').slice(0, 40));
        sections = pair ? LOVE_SECTIONS.pair : LOVE_SECTIONS.solo;
      }
      if (mod === 'synthesis') {
        const chart = ziweiChartFor(profile);
        facts = { bazi: baziFacts(profile), ziwei: chart ? ziweiFacts(chart) : 'not available (gender not given)', zodiac: zodiacFacts(profile) };
      }
    }

    const reading = await writeReading({
      role: spec.role,
      sections,
      extra: spec.extra,
      locale,
      facts,
      memory: body.memory,
      maxTokens: mod === 'synthesis' || mod === 'ziwei' ? 4_800 : 4_000,
    });
    return jsonWithRequestId({ reading }, id);
  } catch (error) {
    console.error('module reading failed', error);
    return jsonWithRequestId({ error: 'The reading could not be written just now. Please try again.' }, id, 502);
  }
}
