import { parseProfile } from '@/lib/profile';
import { getDb } from '@/lib/server/db';
import { deterministicMatch, matchNarrative } from '@/lib/server/match-ai';
import { jsonWithRequestId, readJsonBody, requestId, withinRateLimit } from '@/lib/request-guard';

type InviteRow = {
  inviter_name: string;
  inviter_json: string;
  invitee_name: string | null;
  result_json: string | null;
  locale: string;
  expires_at: number;
};

async function loadInvite(code: string) {
  if (!/^[a-z0-9]{10}$/.test(code)) return null;
  const row = await getDb()
    .prepare('SELECT inviter_name, inviter_json, invitee_name, result_json, locale, expires_at FROM invites WHERE code = ?')
    .bind(code)
    .first<InviteRow>();
  if (!row || row.expires_at < Date.now()) return null;
  return row;
}

function codeFrom(request: Request) {
  return new URL(request.url).pathname.split('/').filter(Boolean).pop() ?? '';
}

/** Public view: inviter's first name, and the shared result once accepted. */
export async function GET(request: Request) {
  const id = requestId();
  const invite = await loadInvite(codeFrom(request));
  if (!invite) return jsonWithRequestId({ error: 'This invite has expired or does not exist.' }, id, 404);
  return jsonWithRequestId(
    {
      inviterName: invite.inviter_name,
      inviteeName: invite.invitee_name,
      result: invite.result_json ? JSON.parse(invite.result_json) : null,
    },
    id,
  );
}

/** The invitee submits their own birth details; both people can then see the result. */
export async function POST(request: Request) {
  const id = requestId();
  if (!withinRateLimit(request, 'invite-accept', 6, 60_000)) {
    return jsonWithRequestId({ error: 'Too many requests.' }, id, 429);
  }
  const code = codeFrom(request);
  const invite = await loadInvite(code);
  if (!invite) return jsonWithRequestId({ error: 'This invite has expired or does not exist.' }, id, 404);
  if (invite.result_json) {
    return jsonWithRequestId({ result: JSON.parse(invite.result_json) }, id);
  }
  try {
    const body = await readJsonBody<{ profile?: unknown; locale?: string; relationship?: string }>(request, 4_096);
    const invitee = parseProfile(body.profile);
    const inviter = parseProfile(JSON.parse(invite.inviter_json));
    if (!invitee || !inviter) return jsonWithRequestId({ error: 'Please check your birth details.' }, id, 400);
    inviter.name = invite.inviter_name;
    const locale = body.locale === 'zh' ? 'zh' : 'en';
    const match = deterministicMatch(inviter, invitee, locale);
    let narrative = null;
    try {
      narrative = await matchNarrative(match, String(body.relationship ?? 'connection').slice(0, 20), locale);
    } catch {
      narrative = null;
    }
    // Store only what the result view needs, not the invitee's birth details.
    const slim = (side: typeof match.a) => ({
      name: side.name,
      chart: { dayMaster: side.chart.dayMaster, dayMasterElement: side.chart.dayMasterElement },
    });
    const result = {
      match: { ...match, a: slim(match.a), b: slim(match.b) },
      narrative,
      locale,
    };
    await getDb()
      .prepare('UPDATE invites SET invitee_name = ?, result_json = ? WHERE code = ?')
      .bind(invitee.name.split(' ')[0].slice(0, 24), JSON.stringify(result), code)
      .run();
    return jsonWithRequestId({ result }, id);
  } catch {
    return jsonWithRequestId({ error: 'Could not compare the charts.' }, id, 500);
  }
}
