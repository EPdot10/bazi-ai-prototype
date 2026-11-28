import { callDeepSeekJson } from '@/lib/deepseek';
import { parseProfile } from '@/lib/profile';
import { jsonWithRequestId, readJsonBody, requestId } from '@/lib/request-guard';
import { baziFacts, REASONING_RULES } from '@/lib/server/bazi-context';
import { consumeFollowUp, refundFollowUp } from '@/lib/server/usage';

/** "What does this term mean in MY chart?" A short personalised note. */
export async function POST(request: Request) {
  const id = requestId();
  let charged = false;
  try {
    const body = await readJsonBody<{ profile?: unknown; term?: string; where?: string; locale?: string }>(request, 4_096);
    const profile = parseProfile(body.profile);
    const term = String(body.term ?? '').slice(0, 12);
    if (!profile || !term) return jsonWithRequestId({ error: 'Missing term or chart.' }, id, 400);
    const quota = await consumeFollowUp(request);
    charged = quota.allowed;
    if (!quota.allowed) return jsonWithRequestId({ error: 'quota', quota }, id, 429);
    const locale = body.locale === 'zh' ? 'zh' : 'en';
    const raw = (await callDeepSeekJson({
      maxTokens: 700,
      system: `Explain what one BaZi term means in this specific chart, in 3-5 sentences: where it sits (pillar, stem or hidden stem), how it interacts with the Day Master and nearby characters, and how it may show up in everyday life. Be concrete and conditional. ${REASONING_RULES}
Return JSON {"note": string}. Write in ${locale === 'zh' ? 'Simplified Chinese' : 'English'}.`,
      user: { term, where: String(body.where ?? '').slice(0, 80), facts: baziFacts(profile) },
    })) as { note?: unknown };
    const note = typeof raw.note === 'string' ? raw.note.slice(0, 1_500) : '';
    if (!note) throw new Error('empty');
    return jsonWithRequestId({ note, quota }, id);
  } catch (error) {
    if (charged) await refundFollowUp(request);
    console.error('term note failed', error);
    return jsonWithRequestId({ error: 'Could not explain this term just now.' }, id, 502);
  }
}
