import { createSession, normaliseEmail, normaliseUsername, sessionCookie } from '@/lib/server/auth';
import { getDb } from '@/lib/server/db';
import { hashPassword } from '@/lib/server/password';
import { jsonWithRequestId, readJsonBody, requestId, withinRateLimit } from '@/lib/request-guard';

export async function POST(request: Request) {
  const id = requestId();
  if (!withinRateLimit(request, 'register', 5, 60 * 60_000)) {
    return jsonWithRequestId({ error: 'Too many sign-ups from this network. Try again later.', code: 'rate' }, id, 429);
  }
  try {
    const body = await readJsonBody<{ email?: string; username?: string; password?: string; locale?: string }>(request, 2_048);
    const email = normaliseEmail(body.email);
    const username = normaliseUsername(body.username);
    const password = typeof body.password === 'string' ? body.password : '';
    if (!email) return jsonWithRequestId({ error: 'Enter a valid email.', code: 'email' }, id, 400);
    if (!username) return jsonWithRequestId({ error: 'Username: 2–24 letters, numbers, _ or Chinese characters.', code: 'username' }, id, 400);
    if (password.length < 8 || password.length > 128) return jsonWithRequestId({ error: 'Password must be at least 8 characters.', code: 'password' }, id, 400);
    const db = getDb();
    const taken = await db
      .prepare('SELECT email, username FROM users WHERE email = ? OR lower(username) = lower(?) LIMIT 1')
      .bind(email, username)
      .first<{ email: string; username: string | null }>();
    if (taken) {
      const which = taken.email === email ? 'email_taken' : 'username_taken';
      return jsonWithRequestId({ error: which === 'email_taken' ? 'That email already has an account.' : 'That username is taken.', code: which }, id, 409);
    }
    const userId = crypto.randomUUID();
    await db
      .prepare('INSERT INTO users (id, email, username, password_hash, locale, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(userId, email, username, await hashPassword(password), body.locale === 'zh' ? 'zh' : 'en', Date.now())
      .run();
    const session = await createSession(userId);
    return jsonWithRequestId({ user: { email, username } }, id, 200, { 'Set-Cookie': sessionCookie(session, request) });
  } catch (error) {
    console.error('register failed', error);
    return jsonWithRequestId({ error: 'Could not create the account. Please try again.', code: 'server' }, id, 500);
  }
}
