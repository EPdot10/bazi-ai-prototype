import { liuyaoCast, xiaoLiuRen } from '@/lib/divination';
import { parseProfile } from '@/lib/profile';
import type { ModuleInput } from '@/lib/records';
import { jsonWithRequestId, readJsonBody, requestId } from '@/lib/request-guard';
import { liuyaoInputValid, loveChart, ziweiChartFor } from '@/lib/server/modules';

/** Deterministic charts for the modules (no AI). */
export async function POST(request: Request) {
  const id = requestId();
  try {
    const body = await readJsonBody<{ module?: string; profiles?: unknown[]; input?: ModuleInput }>(request, 12_000);
    const profiles = (body.profiles ?? []).slice(0, 2).map(parseProfile).filter((p) => p !== null);
    const input = body.input ?? {};
    switch (body.module) {
      case 'ziwei': {
        if (!profiles[0]) return jsonWithRequestId({ error: 'Invalid birth details.' }, id, 400);
        const chart = ziweiChartFor(profiles[0]);
        if (!chart) return jsonWithRequestId({ error: 'gender' }, id, 400);
        return jsonWithRequestId({ chart }, id);
      }
      case 'love': {
        if (!profiles[0]) return jsonWithRequestId({ error: 'Invalid birth details.' }, id, 400);
        return jsonWithRequestId({ chart: loveChart(profiles[0], profiles[1] ?? null) }, id);
      }
      case 'liuyao': {
        if (!liuyaoInputValid(input)) return jsonWithRequestId({ error: 'Invalid cast.' }, id, 400);
        return jsonWithRequestId({ chart: liuyaoCast(input.throws!, input.castAt!, input.timeZone!) }, id);
      }
      case 'find': {
        if (!input.castAt || !input.timeZone) return jsonWithRequestId({ error: 'Invalid time.' }, id, 400);
        return jsonWithRequestId({ chart: xiaoLiuRen(input.castAt, input.timeZone) }, id);
      }
      default:
        return jsonWithRequestId({ error: 'Unknown module.' }, id, 400);
    }
  } catch (error) {
    console.error('module chart failed', error);
    return jsonWithRequestId({ error: 'Could not calculate this chart.' }, id, 400);
  }
}
