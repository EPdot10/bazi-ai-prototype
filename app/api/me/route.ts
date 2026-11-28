import { authEnabled, currentUser } from '@/lib/server/auth';
import { getDb } from '@/lib/server/db';
import { remainingFollowUps } from '@/lib/server/usage';
import { jsonWithRequestId, requestId } from '@/lib/request-guard';

export async function GET(request: Request) {
  const id = requestId();
  const user = await currentUser(request);
  const usage = await remainingFollowUps(request);
  return jsonWithRequestId(
    { user: user ? { email: user.email, username: user.username } : null, authEnabled: authEnabled(), usage },
    id,
  );
}

/** Deletes the account, its sessions, profiles and records. */
export async function DELETE(request: Request) {
  const id = requestId();
  const user = await currentUser(request);
  if (!user) return jsonWithRequestId({ error: 'Not signed in.' }, id, 401);
  const db = getDb();
  await db.batch([
    db.prepare('DELETE FROM records WHERE user_id = ?').bind(user.id),
    db.prepare('DELETE FROM profiles WHERE user_id = ?').bind(user.id),
    db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(user.id),
    db.prepare('DELETE FROM login_tokens WHERE email = ?').bind(user.email),
    db.prepare('DELETE FROM usage WHERE key = ?').bind(`u:${user.id}`),
    db.prepare('UPDATE invites SET inviter_user_id = NULL WHERE inviter_user_id = ?').bind(user.id),
    db.prepare('DELETE FROM users WHERE id = ?').bind(user.id),
  ]);
  return jsonWithRequestId({ ok: true }, id, 200, {
    'Set-Cookie': 'ming_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0',
  });
}
