import { env } from 'cloudflare:workers';

/** The single D1 database (binding name kept from the feedback prototype). */
export function getDb(): D1Database {
  const database = (env as unknown as { FEEDBACK_DB?: D1Database }).FEEDBACK_DB;
  if (!database) throw new Error('DATABASE_NOT_CONFIGURED');
  return database;
}

export function envValue(name: string): string | undefined {
  const fromEnv = (env as unknown as Record<string, unknown>)[name];
  if (typeof fromEnv === 'string' && fromEnv) return fromEnv;
  const fromProcess = process.env[name];
  return fromProcess || undefined;
}
