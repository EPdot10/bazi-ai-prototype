import { envValue, getDb } from '@/lib/server/db';

export const SESSION_COOKIE = 'ming_session';

/** Password accounts are always available; magic links need an email provider. */
export function authEnabled() {
  return true;
}

export function magicLinksEnabled() {
  return Boolean(envValue('RESEND_API_KEY')) || envValue('AUTH_DEV_LINKS') === 'true';
}

export function normaliseUsername(value: unknown) {
  if (typeof value !== 'string') return null;
  const name = value.trim();
  return /^[A-Za-z0-9_\u4e00-\u9fa5]{2,24}$/.test(name) ? name : null;
}

/** Creates a session row and returns the raw token for the cookie. */
export async function createSession(userId: string) {
  const session = randomToken();
  await getDb()
    .prepare('INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)')
    .bind(await sha256(session), userId, Date.now() + SESSION_DAYS * 86_400_000, Date.now())
    .run();
  return session;
}
const SESSION_DAYS = 60;
const TOKEN_MINUTES = 20;

function toHex(bytes: ArrayBuffer | Uint8Array) {
  return [...new Uint8Array(bytes)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

export function randomToken() {
  return toHex(crypto.getRandomValues(new Uint8Array(32)));
}

export async function sha256(value: string) {
  return toHex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)));
}

export function normaliseEmail(value: unknown) {
  if (typeof value !== 'string') return null;
  const email = value.trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return null;
  return email;
}

export function safeNext(value: unknown) {
  return typeof value === 'string' && /^\/(?!\/)[\w\-/?=&.%]*$/.test(value) ? value : '/me';
}

export function readCookie(request: Request, name: string) {
  const header = request.headers.get('cookie') ?? '';
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return decodeURIComponent(rest.join('='));
  }
  return null;
}

export async function createLoginToken(email: string) {
  const token = randomToken();
  await getDb()
    .prepare('INSERT INTO login_tokens (token_hash, email, expires_at) VALUES (?, ?, ?)')
    .bind(await sha256(token), email, Date.now() + TOKEN_MINUTES * 60_000)
    .run();
  return token;
}

export async function consumeLoginToken(token: string) {
  const db = getDb();
  const hash = await sha256(token);
  const row = await db
    .prepare('SELECT email, expires_at, used_at FROM login_tokens WHERE token_hash = ?')
    .bind(hash)
    .first<{ email: string; expires_at: number; used_at: number | null }>();
  if (!row || row.used_at || row.expires_at < Date.now()) return null;
  await db.prepare('UPDATE login_tokens SET used_at = ? WHERE token_hash = ?').bind(Date.now(), hash).run();
  let user = await db
    .prepare('SELECT id, email FROM users WHERE email = ?')
    .bind(row.email)
    .first<{ id: string; email: string }>();
  if (!user) {
    user = { id: crypto.randomUUID(), email: row.email };
    await db
      .prepare('INSERT INTO users (id, email, created_at) VALUES (?, ?, ?)')
      .bind(user.id, user.email, Date.now())
      .run();
  }
  const session = randomToken();
  await db
    .prepare('INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)')
    .bind(await sha256(session), user.id, Date.now() + SESSION_DAYS * 86_400_000, Date.now())
    .run();
  return { user, session };
}

export function sessionCookie(session: string, request: Request) {
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
  return `${SESSION_COOKIE}=${session}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_DAYS * 86_400}${secure}`;
}

export function clearSessionCookie() {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

export async function currentUser(request: Request) {
  const session = readCookie(request, SESSION_COOKIE);
  if (!session || !/^[a-f0-9]{64}$/.test(session)) return null;
  try {
    const row = await getDb()
      .prepare(
        `SELECT users.id AS id, users.email AS email, users.username AS username, sessions.expires_at AS expires_at
         FROM sessions JOIN users ON users.id = sessions.user_id
         WHERE sessions.token_hash = ?`,
      )
      .bind(await sha256(session))
      .first<{ id: string; email: string; username: string | null; expires_at: number }>();
    if (!row || row.expires_at < Date.now()) return null;
    return { id: row.id, email: row.email, username: row.username ?? row.email.split('@')[0] };
  } catch {
    return null;
  }
}

export async function endSession(request: Request) {
  const session = readCookie(request, SESSION_COOKIE);
  if (!session) return;
  await getDb().prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(session)).run();
}

/** Sends the sign-in email through Resend. Returns false when not configured. */
export async function sendMagicLink(email: string, link: string, locale: 'en' | 'zh') {
  const apiKey = envValue('RESEND_API_KEY');
  if (!apiKey) return false;
  const from = envValue('AUTH_EMAIL_FROM') ?? 'MING <hello@epdotstudio.com>';
  const zh = locale === 'zh';
  const subject = zh ? '你的 MING 登录链接' : 'Your MING sign-in link';
  const html = `<div style="font-family:Georgia,serif;background:#f4efe6;padding:40px 24px;color:#1d1b18">
  <div style="max-width:480px;margin:0 auto;background:#fffaf2;border:1px solid #e4dacb;padding:36px">
    <div style="display:inline-block;background:#a8322a;color:#fff;font-size:20px;padding:6px 10px">命</div>
    <h1 style="font-weight:500;font-size:26px;margin:24px 0 8px">${zh ? '欢迎回来' : 'Welcome back'}</h1>
    <p style="font-family:Helvetica,Arial,sans-serif;font-size:15px;line-height:1.6;color:#5b544b">${zh ? '点击下方按钮登录。链接 20 分钟内有效，只能使用一次。' : 'Tap the button below to sign in. The link works once and expires in 20 minutes.'}</p>
    <p style="margin:28px 0"><a href="${link}" style="background:#1d1b18;color:#fff;text-decoration:none;padding:14px 22px;font-family:Helvetica,Arial,sans-serif;font-size:14px;letter-spacing:.06em">${zh ? '登录 MING' : 'Sign in to MING'}</a></p>
    <p style="font-family:Helvetica,Arial,sans-serif;font-size:12px;color:#8b8275">${zh ? '如果不是你本人操作，可以忽略这封邮件。' : 'If you did not request this, you can ignore this email.'}</p>
  </div></div>`;
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: [email], subject, html }),
  });
  if (!response.ok) throw new Error(`EMAIL_SEND_FAILED_${response.status}`);
  return true;
}
