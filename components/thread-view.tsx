'use client';

import { ArrowUp, LoaderCircle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Seal } from '@/components/art';
import { AnswerView } from '@/components/reasoning';
import { recordsCollection, setUsageRemaining, useRecords, useSession } from '@/lib/client/store';
import type { Profile } from '@/lib/profile';
import { recordMemory, type MingRecord, type StructuredAnswer, type Thread } from '@/lib/records';

export async function askGuide(options: {
  profiles: Profile[];
  question: string;
  locale: 'en' | 'zh';
  history: Thread['messages'];
  anchor?: { kind: string; label: string; context?: string };
  records: MingRecord[];
  context?: { module: string; input?: MingRecord['input'] };
}) {
  const response = await fetch('/api/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      profiles: options.profiles,
      question: options.question,
      locale: options.locale,
      anchor: options.anchor,
      history: options.history.slice(-6).map((m) => ({ role: m.role, content: m.answer ? m.answer.answer : m.text })),
      memory: recordMemory(options.records, options.profiles.map((p) => p.id)),
      context: options.context,
    }),
  });
  const body = (await response.json()) as { reply?: StructuredAnswer; error?: string; quota?: { remaining: number; limit: number } };
  if (body.quota) setUsageRemaining(body.quota.remaining, body.quota.limit);
  if (response.status === 429 && body.error === 'quota') throw new Error('quota');
  if (!response.ok || !body.reply) throw new Error(body.error ?? 'No answer.');
  return body.reply;
}

/** A follow-up conversation attached to one record and one anchor. */
export function ThreadView({
  recordId,
  threadId,
  profiles,
  locale,
  onTerm,
  anchorContext,
  autoQuestion,
}: {
  recordId: string;
  threadId: string;
  profiles: Profile[];
  locale: 'en' | 'zh';
  onTerm?: (term: string) => void;
  anchorContext?: string;
  autoQuestion?: string;
}) {
  const zh = locale === 'zh';
  const records = useRecords();
  const session = useSession();
  const record = records.find((r) => r.id === recordId);
  const thread = record?.threads.find((t) => t.id === threadId);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const autoSent = useRef(false);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [thread?.messages.length, busy]);

  async function send(text: string) {
    const question = text.trim();
    const current = recordsCollection.read().find((r) => r.id === recordId);
    const currentThread = current?.threads.find((t) => t.id === threadId);
    if (!question || busy || !current || !currentThread) return;
    setDraft('');
    setError('');
    const withQuestion: MingRecord = {
      ...current,
      threads: current.threads.map((t) =>
        t.id === threadId ? { ...t, updatedAt: Date.now(), messages: [...t.messages, { role: 'user', text: question, at: Date.now() }] } : t,
      ),
    };
    recordsCollection.upsert(withQuestion);
    setBusy(true);
    try {
      const reply = await askGuide({
        profiles,
        question,
        locale,
        history: currentThread.messages,
        anchor: { kind: currentThread.anchor.kind, label: currentThread.anchor.label, context: anchorContext },
        records: recordsCollection.read(),
        context: current.module !== 'bazi' && current.module !== 'ask' ? { module: current.module, input: current.input } : undefined,
      });
      const latest = recordsCollection.read().find((r) => r.id === recordId) ?? withQuestion;
      recordsCollection.upsert({
        ...latest,
        threads: latest.threads.map((t) =>
          t.id === threadId ? { ...t, updatedAt: Date.now(), messages: [...t.messages, { role: 'assistant', text: reply.answer, answer: reply, at: Date.now() }] } : t,
        ),
      });
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : '';
      setError(
        message === 'quota'
          ? zh ? '今天的免费追问次数已用完，明天会自动恢复。' : 'You have used today’s free follow-ups. They reset tomorrow.'
          : zh ? '暂时无法回答，请稍后再试。' : 'No answer right now. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (autoQuestion && !autoSent.current && thread && thread.messages.length === 0) {
      autoSent.current = true;
      queueMicrotask(() => void send(autoQuestion));
    }
  }, [autoQuestion, thread]);

  if (!thread) return null;
  const last = thread.messages[thread.messages.length - 1];

  return (
    <div className="flex flex-col gap-5">
      {thread.messages.map((message, index) =>
        message.role === 'user' ? (
          <p className="ml-auto max-w-[88%] rounded-3xl rounded-br-md bg-[#1f2a44] px-4 py-2.5 text-[#f6f8f2]" key={index}>
            {message.text}
          </p>
        ) : (
          <div className="flex gap-3" key={index}>
            <Seal className="mt-1 shrink-0" size={26} />
            <div className="min-w-0 flex-1">
              {message.answer ? (
                <AnswerView answer={message.answer} locale={locale} onFollowUp={message === last ? (q) => void send(q) : undefined} onTerm={onTerm} />
              ) : (
                <p>{message.text}</p>
              )}
            </div>
          </div>
        ),
      )}
      {busy ? (
        <p className="flex items-center gap-2 text-[#1f2a44]/60">
          <LoaderCircle aria-hidden className="size-4 animate-spin" />
          {zh ? '正在对照命盘推理…' : 'Working through the chart…'}
        </p>
      ) : null}
      {error ? <p className="rounded-xl bg-[#c2402f]/10 px-4 py-3 text-sm text-[#8f2b1f]" role="alert">{error}</p> : null}
      <div ref={endRef} />
      <form
        className="sticky bottom-0 flex items-end gap-2 rounded-[1.4rem] border border-[#1f2a44]/15 bg-white p-1.5"
        onSubmit={(event) => {
          event.preventDefault();
          void send(draft);
        }}
      >
        <label className="sr-only" htmlFor={`thread-${threadId}`}>{zh ? '继续追问' : 'Ask a follow-up'}</label>
        <textarea
          className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-3 py-2.5 text-[#1f2a44] outline-none placeholder:text-[#1f2a44]/40"
          id={`thread-${threadId}`}
          maxLength={600}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              void send(draft);
            }
          }}
          placeholder={zh ? '继续追问…' : 'Ask a follow-up…'}
          rows={1}
          value={draft}
        />
        <button aria-label={zh ? '发送' : 'Send'} className="grid size-10 shrink-0 place-items-center rounded-full bg-[#c2402f] text-white disabled:opacity-40" disabled={busy || !draft.trim()} type="submit">
          <ArrowUp aria-hidden className="size-5" />
        </button>
      </form>
      {session.usage ? (
        <p className="-mt-3 text-center text-xs text-[#1f2a44]/50">
          {zh ? `今日剩余免费追问 ${session.usage.remaining} / ${session.usage.limit} 次` : `${session.usage.remaining} of ${session.usage.limit} free follow-ups left today`}
        </p>
      ) : null}
    </div>
  );
}

/** Creates (or finds) a thread for an anchor and returns its id. */
export function ensureThread(recordId: string, anchor: Thread['anchor']) {
  const record = recordsCollection.read().find((r) => r.id === recordId);
  if (!record) return null;
  const existing = record.threads.find((t) => t.anchor.kind === anchor.kind && t.anchor.key === anchor.key);
  if (existing) return existing.id;
  const thread: Thread = { id: crypto.randomUUID(), anchor, messages: [], updatedAt: Date.now() };
  recordsCollection.upsert({ ...record, threads: [...record.threads, thread] });
  return thread.id;
}
