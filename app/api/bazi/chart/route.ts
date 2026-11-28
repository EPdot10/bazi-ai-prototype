import { parseProfile } from '@/lib/profile';
import { jsonWithRequestId, readJsonBody, requestId } from '@/lib/request-guard';
import { fullChartFor } from '@/lib/server/bazi-context';

export async function POST(request: Request) {
  const id = requestId();
  try {
    const profile = parseProfile(await readJsonBody(request, 4_096));
    if (!profile) return jsonWithRequestId({ error: 'Invalid birth details.' }, id, 400);
    return jsonWithRequestId({ chart: fullChartFor(profile) }, id);
  } catch {
    return jsonWithRequestId({ error: 'Could not calculate this chart.' }, id, 400);
  }
}
