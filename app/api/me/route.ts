import { authEnabled, currentUser } from '@/lib/server/auth';
import { getDb } from '@/lib/server/db';
import { jsonWithRequestId, requestId } from '@/lib/request-guard';

export async function GET(request: Request) {
  const id = requestId();
  const user = await currentUser(request);
  return jsonWithRequestId({ user: user ? { email: user.email } : null, authEnabled: authEnabled() }, id);
}

/** Deletes the account, its sessions and every saved profile. */
export async function DELETE(request: Request) {
  const id = requestId();
  const user = await currentUser(request);
  if (!user) return jsonWithRequestId({ error: 'Not signed in.' }, id, 401);
  const db = getDb();
  await db.batch([
    db.prepare('DELETE FROM profiles WHERE user_id = ?').bind(user.id),
    db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(user.id),
    db.prepare('DELETE FROM login_tokens WHERE email = ?').bind(user.email),
    db.prepare('UPDATE invites SET inviter_user_id = NULL WHERE inviter_user_id = ?').bind(user.id),
    db.prepare('DELETE FROM users WHERE id = ?').bind(user.id),
  ]);
  return jsonWithRequestId({ ok: true }, id, 200, {
    'Set-Cookie': 'ming_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0',
  });
}
