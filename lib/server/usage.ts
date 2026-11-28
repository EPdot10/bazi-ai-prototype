import { clientIp } from '@/lib/request-guard';
import { currentUser } from '@/lib/server/auth';
import { envValue, getDb } from '@/lib/server/db';

export function dailyFollowUpLimit() {
  const value = Number(envValue('DAILY_FOLLOWUP_LIMIT'));
  return Number.isFinite(value) && value > 0 ? value : 20;
}

/** Counts one AI follow-up for the user (or IP for guests). Returns remaining, or -1 when over. */
export async function consumeFollowUp(request: Request) {
  const user = await currentUser(request);
  const key = user ? `u:${user.id}` : `ip:${clientIp(request)}`;
  const day = new Date().toISOString().slice(0, 10);
  const limit = dailyFollowUpLimit();
  try {
    const db = getDb();
    const row = await db.prepare('SELECT count FROM usage WHERE key = ? AND day = ?').bind(key, day).first<{ count: number }>();
    const used = row?.count ?? 0;
    if (used >= limit) return { allowed: false, remaining: 0, limit };
    await db
      .prepare('INSERT INTO usage (key, day, count) VALUES (?, ?, 1) ON CONFLICT (key, day) DO UPDATE SET count = count + 1')
      .bind(key, day)
      .run();
    return { allowed: true, remaining: limit - used - 1, limit };
  } catch {
    // If the counter fails, do not block the user.
    return { allowed: true, remaining: limit, limit };
  }
}

export async function remainingFollowUps(request: Request) {
  const user = await currentUser(request);
  const key = user ? `u:${user.id}` : `ip:${clientIp(request)}`;
  const day = new Date().toISOString().slice(0, 10);
  const limit = dailyFollowUpLimit();
  try {
    const row = await getDb().prepare('SELECT count FROM usage WHERE key = ? AND day = ?').bind(key, day).first<{ count: number }>();
    return { remaining: Math.max(0, limit - (row?.count ?? 0)), limit };
  } catch {
    return { remaining: limit, limit };
  }
}

/** Gives back a follow-up when the AI call failed after counting. */
export async function refundFollowUp(request: Request) {
  const user = await currentUser(request);
  const key = user ? `u:${user.id}` : `ip:${clientIp(request)}`;
  const day = new Date().toISOString().slice(0, 10);
  try {
    await getDb().prepare('UPDATE usage SET count = MAX(count - 1, 0) WHERE key = ? AND day = ?').bind(key, day).run();
  } catch {
    // best effort
  }
}
