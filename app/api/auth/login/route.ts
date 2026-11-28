import { createSession, sessionCookie } from '@/lib/server/auth';
import { getDb } from '@/lib/server/db';
import { verifyPassword } from '@/lib/server/password';
import { jsonWithRequestId, readJsonBody, requestId, withinRateLimit } from '@/lib/request-guard';

export async function POST(request: Request) {
  const id = requestId();
  if (!withinRateLimit(request, 'login', 10, 10 * 60_000)) {
    return jsonWithRequestId({ error: 'Too many attempts. Wait a few minutes and try again.', code: 'rate' }, id, 429);
  }
  try {
    const body = await readJsonBody<{ identifier?: string; password?: string }>(request, 2_048);
    const identifier = String(body.identifier ?? '').trim().toLowerCase();
    const password = String(body.password ?? '');
    if (!identifier || !password) return jsonWithRequestId({ error: 'Enter your email or username and password.', code: 'missing' }, id, 400);
    const user = await getDb()
      .prepare('SELECT id, email, username, password_hash FROM users WHERE email = ? OR lower(username) = ? LIMIT 1')
      .bind(identifier, identifier)
      .first<{ id: string; email: string; username: string | null; password_hash: string | null }>();
    const ok = user ? await verifyPassword(password, user.password_hash) : false;
    if (!user || !ok) return jsonWithRequestId({ error: 'Email/username or password is incorrect.', code: 'invalid' }, id, 401);
    const session = await createSession(user.id);
    return jsonWithRequestId({ user: { email: user.email, username: user.username } }, id, 200, { 'Set-Cookie': sessionCookie(session, request) });
  } catch (error) {
    console.error('login failed', error);
    return jsonWithRequestId({ error: 'Sign-in failed. Please try again.', code: 'server' }, id, 500);
  }
}
