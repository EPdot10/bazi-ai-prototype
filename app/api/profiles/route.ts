import { parseProfile } from '@/lib/profile';
import { currentUser } from '@/lib/server/auth';
import { getDb } from '@/lib/server/db';
import { jsonWithRequestId, readJsonBody, requestId } from '@/lib/request-guard';

const MAX_PROFILES = 30;

export async function GET(request: Request) {
  const id = requestId();
  const user = await currentUser(request);
  if (!user) return jsonWithRequestId({ error: 'Not signed in.' }, id, 401);
  const rows = await getDb()
    .prepare('SELECT data_json FROM profiles WHERE user_id = ? ORDER BY updated_at DESC LIMIT ?')
    .bind(user.id, MAX_PROFILES)
    .all<{ data_json: string }>();
  const profiles = (rows.results ?? [])
    .map((row) => {
      try {
        return parseProfile(JSON.parse(row.data_json));
      } catch {
        return null;
      }
    })
    .filter(Boolean);
  return jsonWithRequestId({ profiles }, id);
}

/** Upserts the given profiles (used for first-time sync and every edit). */
export async function PUT(request: Request) {
  const id = requestId();
  const user = await currentUser(request);
  if (!user) return jsonWithRequestId({ error: 'Not signed in.' }, id, 401);
  const body = await readJsonBody<{ profiles?: unknown[] }>(request, 64_000);
  const profiles = (body.profiles ?? []).slice(0, MAX_PROFILES).map(parseProfile).filter((p) => p !== null);
  const db = getDb();
  if (profiles.length) {
    await db.batch(
      profiles.map((profile) =>
        db
          .prepare(
            `INSERT INTO profiles (id, user_id, data_json, updated_at) VALUES (?, ?, ?, ?)
             ON CONFLICT (user_id, id) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at`,
          )
          .bind(profile.id, user.id, JSON.stringify(profile), profile.updatedAt),
      ),
    );
  }
  return jsonWithRequestId({ ok: true, saved: profiles.length }, id);
}

export async function DELETE(request: Request) {
  const id = requestId();
  const user = await currentUser(request);
  if (!user) return jsonWithRequestId({ error: 'Not signed in.' }, id, 401);
  const profileId = new URL(request.url).searchParams.get('id') ?? '';
  await getDb().prepare('DELETE FROM profiles WHERE user_id = ? AND id = ?').bind(user.id, profileId).run();
  return jsonWithRequestId({ ok: true }, id);
}
