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

export interface MingRecord {
  id: string;
  module: 'bazi' | 'ask' | 'match' | 'liuyao' | 'ziwei' | 'zodiac' | 'find';
  profileId?: string;
  /** For Ask conversations about one or two people. */
  profileIds?: string[];
  title: string;
  locale: 'en' | 'zh';
  createdAt: number;
  updatedAt: number;
  bazi?: { reading?: BaziReading; past?: PastWindow[]; termNotes?: Record<string, string> };
  threads: Thread[];
}

/** Compact memory the AI receives about earlier work (no names or birth details). */
export function recordMemory(records: MingRecord[], profileIds: string[]) {
  return records
    .filter((r) => !r.profileId || profileIds.includes(r.profileId))
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, 8)
    .map((r) => ({
      module: r.module,
      date: new Date(r.updatedAt).toISOString().slice(0, 10),
      summary: r.bazi?.reading?.summary?.slice(0, 600) ?? '',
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
    .filter((m) => m.summary || m.recentQuestions.length || m.pastFeedback.length);
}
