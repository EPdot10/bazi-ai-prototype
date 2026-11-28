import { parseProfile } from '@/lib/profile';
import { currentUser } from '@/lib/server/auth';
import { getDb } from '@/lib/server/db';
import { jsonWithRequestId, readJsonBody, requestId, withinRateLimit } from '@/lib/request-guard';

const ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';

function inviteCode() {
  return [...crypto.getRandomValues(new Uint8Array(10))].map((b) => ALPHABET[b % ALPHABET.length]).join('');
}

/** Creates a compatibility invite that carries the inviter's chart. */
export async function POST(request: Request) {
  const id = requestId();
  if (!withinRateLimit(request, 'invite', 10, 60 * 60_000)) {
    return jsonWithRequestId({ error: 'Too many invites. Try again later.' }, id, 429);
  }
  try {
    const body = await readJsonBody<{ profile?: unknown; locale?: string }>(request, 4_096);
    const profile = parseProfile(body.profile);
    if (!profile) return jsonWithRequestId({ error: 'Your birth details are needed first.' }, id, 400);
    const user = await currentUser(request);
    const code = inviteCode();
    const firstName = profile.name.split(' ')[0].slice(0, 24);
    await getDb()
      .prepare(
        `INSERT INTO invites (code, inviter_name, inviter_json, inviter_user_id, locale, created_at, expires_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(code, firstName, JSON.stringify(profile), user?.id ?? null, body.locale === 'zh' ? 'zh' : 'en', Date.now(), Date.now() + 30 * 86_400_000)
      .run();
    return jsonWithRequestId({ code }, id);
  } catch {
    return jsonWithRequestId({ error: 'Could not create the invite.' }, id, 500);
  }
}
