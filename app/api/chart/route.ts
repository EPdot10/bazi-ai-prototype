import { parseProfile } from '@/lib/profile';
import { jsonWithRequestId, readJsonBody, requestId, rateLimitsEnabled, withinRateLimit } from '@/lib/request-guard';
import { summariseChart } from '@/lib/server/chart';

export async function POST(request: Request) {
  const id = requestId();
  if (rateLimitsEnabled() && !withinRateLimit(request, 'chart', 60, 60_000)) {
    return jsonWithRequestId({ error: 'Too many requests.' }, id, 429);
  }
  try {
    const profile = parseProfile(await readJsonBody(request, 4_096));
    if (!profile) return jsonWithRequestId({ error: 'Invalid birth details.' }, id, 400);
    const { facts: _facts, ...summary } = summariseChart(profile);
    return jsonWithRequestId({ chart: summary }, id);
  } catch {
    return jsonWithRequestId({ error: 'Could not calculate this chart.' }, id, 400);
  }
}
