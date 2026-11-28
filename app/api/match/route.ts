import { parseProfile } from '@/lib/profile';
import { jsonWithRequestId, readJsonBody, requestId, rateLimitsEnabled, withinRateLimit } from '@/lib/request-guard';
import { deterministicMatch, matchNarrative } from '@/lib/server/match-ai';

export async function POST(request: Request) {
  const id = requestId();
  if (rateLimitsEnabled() && !withinRateLimit(request, 'match', 12, 60_000)) {
    return jsonWithRequestId({ error: 'Too many requests. Try again in a minute.' }, id, 429);
  }
  try {
    const body = await readJsonBody<{ a?: unknown; b?: unknown; locale?: string; relationship?: string; narrative?: boolean }>(request, 8_192);
    const a = parseProfile(body.a);
    const b = parseProfile(body.b);
    if (!a || !b) return jsonWithRequestId({ error: 'Both people need valid birth details.' }, id, 400);
    const locale = body.locale === 'zh' ? 'zh' : 'en';
    const match = deterministicMatch(a, b, locale);
    let narrative = null;
    if (body.narrative !== false) {
      try {
        narrative = await matchNarrative(match, String(body.relationship ?? 'partner').slice(0, 20), locale);
      } catch {
        narrative = null;
      }
    }
    return jsonWithRequestId({ match, narrative }, id);
  } catch {
    return jsonWithRequestId({ error: 'Could not compare these charts.' }, id, 400);
  }
}
