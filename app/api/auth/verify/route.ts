import { consumeLoginToken, safeNext, sessionCookie } from '@/lib/server/auth';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get('token') ?? '';
  const next = safeNext(url.searchParams.get('next'));
  if (!/^[a-f0-9]{64}$/.test(token)) {
    return Response.redirect(new URL('/login?error=invalid', url.origin), 302);
  }
  try {
    const result = await consumeLoginToken(token);
    if (!result) return Response.redirect(new URL('/login?error=expired', url.origin), 302);
    const headers = new Headers({ Location: new URL(`${next}${next.includes('?') ? '&' : '?'}signedin=1`, url.origin).toString() });
    headers.append('Set-Cookie', sessionCookie(result.session, request));
    return new Response(null, { status: 302, headers });
  } catch {
    return Response.redirect(new URL('/login?error=server', url.origin), 302);
  }
}
