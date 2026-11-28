import { currentUser } from '@/lib/server/auth';
import { getDb } from '@/lib/server/db';
import { jsonWithRequestId, readJsonBody, requestId } from '@/lib/request-guard';

const MAX_RECORDS = 300;
const MAX_RECORD_BYTES = 120_000;

function validRecord(value: unknown) {
  if (!value || typeof value !== 'object') return null;
  const r = value as Record<string, unknown>;
  if (typeof r.id !== 'string' || !/^[A-Za-z0-9_-]{6,64}$/.test(r.id)) return null;
  if (typeof r.module !== 'string' || !/^[a-z-]{2,20}$/.test(r.module)) return null;
  if (typeof r.updatedAt !== 'number') return null;
  const json = JSON.stringify(r);
  if (json.length > MAX_RECORD_BYTES) return null;
  return { id: r.id, module: r.module, profileId: typeof r.profileId === 'string' ? r.profileId : null, updatedAt: r.updatedAt, json };
}

export async function GET(request: Request) {
  const id = requestId();
  const user = await currentUser(request);
  if (!user) return jsonWithRequestId({ error: 'Not signed in.' }, id, 401);
  const rows = await getDb()
    .prepare('SELECT data_json FROM records WHERE user_id = ? ORDER BY updated_at DESC LIMIT ?')
    .bind(user.id, MAX_RECORDS)
    .all<{ data_json: string }>();
  const records = (rows.results ?? []).flatMap((row) => {
    try {
      return [JSON.parse(row.data_json)];
    } catch {
      return [];
    }
  });
  return jsonWithRequestId({ records }, id);
}

export async function PUT(request: Request) {
  const id = requestId();
  const user = await currentUser(request);
  if (!user) return jsonWithRequestId({ error: 'Not signed in.' }, id, 401);
  const body = await readJsonBody<{ records?: unknown[] }>(request, 1_500_000);
  const records = (body.records ?? []).slice(0, 50).map(validRecord).filter((r) => r !== null);
  const db = getDb();
  if (records.length) {
    await db.batch(
      records.map((r) =>
        db
          .prepare(
            `INSERT INTO records (id, user_id, profile_id, module, data_json, updated_at) VALUES (?, ?, ?, ?, ?, ?)
             ON CONFLICT (user_id, id) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at, profile_id = excluded.profile_id`,
          )
          .bind(r.id, user.id, r.profileId, r.module, r.json, r.updatedAt),
      ),
    );
  }
  return jsonWithRequestId({ ok: true, saved: records.length }, id);
}

export async function DELETE(request: Request) {
  const id = requestId();
  const user = await currentUser(request);
  if (!user) return jsonWithRequestId({ error: 'Not signed in.' }, id, 401);
  const recordId = new URL(request.url).searchParams.get('id') ?? '';
  await getDb().prepare('DELETE FROM records WHERE user_id = ? AND id = ?').bind(user.id, recordId).run();
  return jsonWithRequestId({ ok: true }, id);
}
