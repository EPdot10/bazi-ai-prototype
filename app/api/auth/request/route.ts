import { createLoginToken, normaliseEmail, safeNext, sendMagicLink } from '@/lib/server/auth';
import { envValue } from '@/lib/server/db';
import { jsonWithRequestId, readJsonBody, requestId, withinRateLimit } from '@/lib/request-guard';

export async function POST(request: Request) {
  const id = requestId();
  if (!withinRateLimit(request, 'auth-request', 5, 10 * 60_000)) {
    return jsonWithRequestId({ error: 'Too many sign-in attempts. Please wait a few minutes.' }, id, 429);
  }
  try {
    const body = await readJsonBody<{ email?: string; locale?: string; next?: string }>(request, 1_024);
    const email = normaliseEmail(body.email);
    if (!email) return jsonWithRequestId({ error: 'Please enter a valid email address.' }, id, 400);
    const locale = body.locale === 'zh' ? 'zh' : 'en';
    const token = await createLoginToken(email);
    const origin = envValue('PUBLIC_SITE_URL') ?? new URL(request.url).origin;
    const link = `${origin}/api/auth/verify?token=${token}&next=${encodeURIComponent(safeNext(body.next))}`;
    const sent = await sendMagicLink(email, link, locale);
    if (!sent) {
      // Local development without an email provider: show the link on screen.
      if (envValue('AUTH_DEV_LINKS') === 'true') {
        return jsonWithRequestId({ sent: false, devLink: link }, id);
      }
      return jsonWithRequestId({ error: 'Email sign-in is not configured yet.' }, id, 503);
    }
    return jsonWithRequestId({ sent: true }, id);
  } catch (error) {
    console.error('auth request failed', error);
    return jsonWithRequestId({ error: 'Could not send the sign-in link. Please try again.' }, id, 500);
  }
}
