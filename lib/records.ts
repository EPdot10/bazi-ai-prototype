// Shared shapes for saved readings and follow-up threads (client + server).

export interface ReasoningStep {
  basis: string;
  rule: string;
  meaning: string;
  terms: string[];
}

export interface StructuredAnswer {
  answer: string;
  reasoning: ReasoningStep[];
  tryThis: string;
  confidence: string;
  followUps: string[];
}

export interface ReadingSection {
  id: string;
  title: string;
  conclusion: string;
  reasoning: ReasoningStep[];
  action: string;
}

export interface BaziReading {
  headline: string;
  overview: string;
  sections: ReadingSection[];
  limits: string;
  summary: string;
}

export interface PastWindow {
  period: string;
  headline: string;
  checkableEvent: string;
  narrative: string;
  basis: string;
  rating?: 'Match' | 'Partial' | 'Miss' | 'CannotJudge';
}

export interface ThreadMessage {
  role: 'user' | 'assistant';
  text: string;
  answer?: StructuredAnswer;
  at: number;
}

export interface Thread {
  id: string;
  anchor: { kind: 'general' | 'section' | 'term' | 'step'; key: string; label: string };
  messages: ThreadMessage[];
  updatedAt: number;
}

export type ModuleKey = 'bazi' | 'ask' | 'match' | 'love' | 'liuyao' | 'ziwei' | 'zodiac' | 'find' | 'synthesis';

/** Module input the server needs to recompute facts for follow-ups (never names). */
export interface ModuleInput {
  /** liuyao */
  question?: string;
  category?: string;
  throws?: number[];
  castAt?: string;
  timeZone?: string;
  /** find */
  item?: string;
  lostWhere?: string;
  lostWhen?: string;
  notes?: string;
  /** love */
  relationship?: string;
}

export interface MingRecord {
  id: string;
  module: ModuleKey;
  profileId?: string;
  /** For Ask conversations about one or two people. */
  profileIds?: string[];
  title: string;
  locale: 'en' | 'zh';
  createdAt: number;
  updatedAt: number;
  bazi?: { reading?: BaziReading; past?: PastWindow[]; termNotes?: Record<string, string> };
  /** Generic structured reading for the other modules (same shape as BaZi). */
  reading?: BaziReading;
  input?: ModuleInput;
  /** One-line description of the input for lists and memory, e.g. the question asked. */
  memo?: string;
  threads: Thread[];
}

export function readingOf(record: MingRecord) {
  return record.bazi?.reading ?? record.reading;
}

/** Compact memory the AI receives about earlier work (no names or birth details). */
export function recordMemory(records: MingRecord[], profileIds: string[]) {
  return records
    .filter((r) => (!r.profileId || profileIds.includes(r.profileId)) && (!r.profileIds?.length || r.profileIds.some((id) => profileIds.includes(id))))
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, 10)
    .map((r) => ({
      module: r.module,
      date: new Date(r.updatedAt).toISOString().slice(0, 10),
      about: r.memo?.slice(0, 200) ?? '',
      summary: readingOf(r)?.summary?.slice(0, 600) ?? '',
      pastFeedback: (r.bazi?.past ?? [])
        .filter((p) => p.rating)
        .map((p) => `${p.period}: ${p.checkableEvent} -> ${p.rating}`)
        .slice(0, 6),
      recentQuestions: r.threads
        .flatMap((t) => t.messages.filter((m) => m.role === 'user').map((m) => m.text))
        .slice(-4)
        .map((q) => q.slice(0, 200)),
      recentAnswers: r.threads
        .flatMap((t) => t.messages.filter((m) => m.role === 'assistant' && m.answer).map((m) => m.answer!.answer))
        .slice(-3)
        .map((a) => a.slice(0, 300)),
    }))
    .filter((m) => m.summary || m.about || m.recentQuestions.length || m.pastFeedback.length);
}

/** Where to reopen a saved record. */
export function recordHref(record: MingRecord) {
  const p = encodeURIComponent(record.profileId ?? '');
  switch (record.module) {
    case 'bazi':
      return `/bazi?p=${p}`;
    case 'zodiac':
    case 'ziwei':
    case 'synthesis':
      return `/${record.module}?p=${p}`;
    case 'love':
      return record.profileIds && record.profileIds.length > 1 ? `/love?with=${encodeURIComponent(record.profileIds[1])}` : '/love';
    case 'liuyao':
    case 'find':
      return `/${record.module}?r=${encodeURIComponent(record.id)}`;
    case 'match':
      return '/match';
    default:
      return `/ask?r=${encodeURIComponent(record.id)}`;
  }
}

export const MODULE_META: Record<string, { en: string; zh: string; glyph: string; color: string }> = {
  bazi: { en: 'BaZi', zh: '八字', glyph: '八', color: '#c2402f' },
  ask: { en: 'Ask', zh: '问', glyph: '问', color: '#1f2a44' },
  match: { en: 'Match', zh: '合盘', glyph: '合', color: '#a0577a' },
  love: { en: 'Love', zh: '恋爱', glyph: '缘', color: '#a0577a' },
  zodiac: { en: 'Zodiac', zh: '生肖', glyph: '肖', color: '#a0762f' },
  ziwei: { en: 'Zi Wei', zh: '紫微', glyph: '紫', color: '#5b4a8a' },
  liuyao: { en: 'Six Yao', zh: '六爻', glyph: '卦', color: '#1f2a44' },
  find: { en: 'Find', zh: '寻物', glyph: '寻', color: '#3f6b4b' },
  synthesis: { en: 'Synthesis', zh: '综合', glyph: '综', color: '#b08d4a' },
};
