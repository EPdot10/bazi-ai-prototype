import { clearSessionCookie, endSession } from '@/lib/server/auth';

export async function POST(request: Request) {
  try {
    await endSession(request);
  } catch {
    // Clearing the cookie is enough for the browser either way.
  }
  return new Response(JSON.stringify({ ok: true }), {
    headers: { 'Content-Type': 'application/json', 'Set-Cookie': clearSessionCookie(), 'Cache-Control': 'no-store' },
  });
}
