import { jsonWithRequestId, readJsonBody, requestId } from '@/lib/request-guard';
import { buildToday } from '@/lib/today';

export async function POST(request: Request) {
  const id = requestId();
  try {
    const body = await readJsonBody<{ date?: string; dayMaster?: string; dayBranch?: string; locale?: string }>(request, 1_024);
    if (!body.date || !/^\d{4}-\d{2}-\d{2}$/.test(body.date)) {
      return jsonWithRequestId({ error: 'Invalid date.' }, id, 400);
    }
    const today = buildToday({
      date: body.date,
      dayMaster: body.dayMaster,
      dayBranch: body.dayBranch,
      locale: body.locale === 'zh' ? 'zh' : 'en',
    });
    return jsonWithRequestId({ today }, id);
  } catch {
    return jsonWithRequestId({ error: 'Could not build today.' }, id, 400);
  }
}
