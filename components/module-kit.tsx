'use client';

import { ChevronRight, LoaderCircle, MessageCircle, Sparkles } from 'lucide-react';
import { useState } from 'react';

import Link from '@/components/link';
import { ProfileForm, relationLabel } from '@/components/profile-form';
import { GlossaryScope, ReasoningSteps, useGlossaryScope } from '@/components/reasoning';
import { Sheet } from '@/components/sheet';
import { ThreadView, ensureThread } from '@/components/thread-view';
import { recordsCollection, recordMemoryFor, useProfiles } from '@/lib/client/store';
import { glossaryEntry, type GlossaryGroup } from '@/lib/content/glossary';
import type { Profile } from '@/lib/profile';
import type { BaziReading, MingRecord, ModuleInput, ReadingSection, Thread } from '@/lib/records';

type Locale = 'en' | 'zh';

/* ---------------- data helpers ---------------- */

export function findRecord(predicate: (r: MingRecord) => boolean) {
  return recordsCollection.read().find(predicate) ?? null;
}

export function createRecord(partial: Omit<MingRecord, 'id' | 'createdAt' | 'updatedAt' | 'threads'> & { threads?: Thread[] }) {
  const now = Date.now();
  return recordsCollection.upsert({ id: crypto.randomUUID(), createdAt: now, updatedAt: now, threads: [], ...partial } as MingRecord);
}

export function patchRecord(id: string, patch: Partial<MingRecord>) {
  const record = recordsCollection.read().find((r) => r.id === id);
  if (!record) return null;
  return recordsCollection.upsert({ ...record, ...patch });
}

export async function fetchModuleChart<T>(module: string, payload: { profiles?: Profile[]; input?: ModuleInput }) {
  const response = await fetch('/api/module-chart', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ module, ...payload }) });
  const body = (await response.json()) as { chart?: T; error?: string };
  if (!response.ok || !body.chart) throw new Error(body.error ?? 'chart');
  return body.chart;
}

export async function fetchModuleReading(module: string, payload: { profiles?: Profile[]; input?: ModuleInput; locale: Locale; withMemory?: boolean }) {
  const memory = payload.withMemory === false ? undefined : recordMemoryFor((payload.profiles ?? []).map((p) => p.id), module);
  const response = await fetch('/api/reading', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ module, profiles: payload.profiles, input: payload.input, locale: payload.locale, memory }),
  });
  const body = (await response.json()) as { reading?: BaziReading; error?: string };
  if (body.error === 'crisis') throw new Error('crisis');
  if (!response.ok || !body.reading) throw new Error(body.error ?? 'reading');
  return body.reading;
}

/* ---------------- layout pieces ---------------- */

export function ModuleHeader({ locale, title, crumb, subtitle, children }: { locale: Locale; title: string; crumb: string; subtitle?: React.ReactNode; children?: React.ReactNode }) {
  const zh = locale === 'zh';
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm text-[#1f2a44]/60">
          <Link className="hover:underline" href="/explore">{zh ? '测算' : 'Readings'}</Link>
          <ChevronRight aria-hidden className="mx-1 inline size-3.5" />
          {crumb}
        </p>
        <h1 className="font-serif text-4xl font-semibold text-[#1f2a44]">{title}</h1>
        {subtitle ? <p className="mt-1 text-sm text-[#1f2a44]/60">{subtitle}</p> : null}
      </div>
      {children}
    </div>
  );
}

export function ProfileSwitcher({ profiles, selectedId, onSelect, locale }: { profiles: Profile[]; selectedId: string; onSelect: (id: string) => void; locale: Locale }) {
  if (profiles.length < 2) return null;
  return (
    <div className="no-scrollbar -mx-5 flex max-w-full gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0">
      {profiles.map((p) => (
        <button
          aria-pressed={p.id === selectedId}
          className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm ${p.id === selectedId ? 'border-[#1f2a44] bg-[#1f2a44] text-[#f6f8f2]' : 'border-[#1f2a44]/20 text-[#1f2a44]/75'}`}
          key={p.id}
          onClick={() => onSelect(p.id)}
          type="button"
        >
          {p.name} · {relationLabel(p.relation, locale)}
        </button>
      ))}
    </div>
  );
}

/** Used by profile-based modules when no profile exists yet. */
export function NeedProfile({ locale, title, intro }: { locale: Locale; title: string; intro: string }) {
  const { save } = useProfiles();
  const zh = locale === 'zh';
  return (
    <>
      <h1 className="font-serif text-4xl font-semibold text-[#1f2a44]">{title}</h1>
      <p className="mt-2 max-w-2xl text-[#1f2a44]/70">{intro}</p>
      <div className="sheet mt-6 p-6">
        <ProfileForm fixedRelation="self" locale={locale} onSubmit={(p) => void save({ ...p, relation: 'self' })} submitLabel={zh ? '保存并开始' : 'Save and start'} />
      </div>
    </>
  );
}

export function GenderPrompt({ locale, profile, reason }: { locale: Locale; profile: Profile; reason: string }) {
  const { save } = useProfiles();
  const zh = locale === 'zh';
  return (
    <div className="mt-6 rounded-2xl border border-dashed border-[#1f2a44]/25 p-5 text-[#1f2a44]/80">
      <p>{reason}</p>
      <div className="mt-3 flex gap-2">
        {(['female', 'male'] as const).map((g) => (
          <button className="btn btn-ghost min-h-9 px-4 text-sm" key={g} onClick={() => save({ ...profile, gender: g })} type="button">
            {g === 'female' ? (zh ? '女' : 'Female') : zh ? '男' : 'Male'}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------------- AI reading ---------------- */

export function ReadingBlock({
  locale,
  reading,
  busy,
  error,
  onGenerate,
  label,
  introTitle,
  intro,
  cta,
  icons = {},
  onTerm,
  onAsk,
}: {
  locale: Locale;
  reading?: BaziReading;
  busy: boolean;
  error: string;
  onGenerate: () => void;
  label: string;
  introTitle: string;
  intro: string;
  cta: string;
  icons?: Record<string, string>;
  onTerm: (term: string) => void;
  onAsk: (anchor: Thread['anchor'], context: string) => void;
}) {
  const zh = locale === 'zh';
  return (
    <div className="space-y-4">
      <div className="rounded-[1.75rem] bg-[#1f2a44] p-6 text-[#f6f8f2]">
        <div className="flex items-center gap-2 text-sm text-[#e7c98d]">
          <Sparkles aria-hidden className="size-4" />
          {label}
        </div>
        {reading ? (
          <>
            <h2 className="mt-2 font-serif text-2xl leading-snug font-semibold">{reading.headline}</h2>
            <p className="mt-3 leading-7 text-white/80">{reading.overview}</p>
          </>
        ) : (
          <>
            <h2 className="mt-2 font-serif text-2xl font-semibold">{introTitle}</h2>
            <p className="mt-2 leading-7 text-white/75">{intro}</p>
            <button className="btn btn-seal mt-5" disabled={busy} onClick={onGenerate} type="button">
              {busy ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : null}
              {busy ? (zh ? '正在推理…' : 'Working…') : cta}
            </button>
          </>
        )}
      </div>
      {error ? <p className="rounded-xl bg-[#c2402f]/10 px-4 py-3 text-sm text-[#8f2b1f]" role="alert">{error}</p> : null}
      {reading ? (
        <>
          {reading.sections.map((section: ReadingSection, index) => (
            <details className="group sheet overflow-hidden" key={section.id + index} open={index === 0}>
              <summary className="flex cursor-pointer list-none items-center gap-3 p-5">
                <span className="font-han grid size-10 shrink-0 place-items-center rounded-xl bg-[#1f2a44] text-lg text-[#f6f8f2]">{icons[section.id] ?? String(index + 1)}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-[#1f2a44]">{section.title}</span>
                  <span className="block truncate text-sm text-[#1f2a44]/60 group-open:hidden">{section.conclusion}</span>
                </span>
                <ChevronRight aria-hidden className="size-5 text-[#1f2a44]/40 transition-transform group-open:rotate-90" />
              </summary>
              <div className="space-y-4 px-5 pb-5">
                <p className="leading-7 text-[#1f2a44]/90">{section.conclusion}</p>
                <ReasoningSteps
                  locale={locale}
                  onAsk={(step) =>
                    onAsk({ kind: 'step', key: `${section.id}-${step.basis.slice(0, 24)}`, label: `${section.title}: ${step.basis.slice(0, 40)}` }, `${section.conclusion}\n${step.basis} | ${step.rule} | ${step.meaning}`)
                  }
                  onTerm={onTerm}
                  steps={section.reasoning}
                />
                {section.action ? (
                  <p className="border-l-2 border-[#3f6b4b] pl-4 leading-7 whitespace-pre-line text-[#1f2a44]/85">
                    <span className="font-semibold text-[#3f6b4b]">{zh ? '建议：' : 'Try: '}</span>
                    {section.action}
                  </p>
                ) : null}
                <button
                  className="btn btn-ghost min-h-10 text-sm"
                  onClick={() => onAsk({ kind: 'section', key: section.id, label: section.title }, `${section.conclusion}\n${section.reasoning.map((s) => `${s.basis} → ${s.meaning}`).join('\n')}`)}
                  type="button"
                >
                  <MessageCircle aria-hidden className="size-4" />
                  {zh ? `追问「${section.title}」` : `Ask about ${section.title.toLowerCase()}`}
                </button>
              </div>
            </details>
          ))}
          {reading.limits ? <p className="text-xs leading-5 text-[#1f2a44]/50">{reading.limits}</p> : null}
          <button className="text-sm text-[#1f2a44]/60 underline-offset-4 hover:underline" disabled={busy} onClick={onGenerate} type="button">
            {busy ? (zh ? '重新生成中…' : 'Rewriting…') : zh ? '重新生成解读' : 'Rewrite the reading'}
          </button>
        </>
      ) : null}
    </div>
  );
}

export function ThreadList({ record, locale, onOpen, title }: { record: MingRecord | null; locale: Locale; onOpen: (thread: Thread) => void; title?: string }) {
  const zh = locale === 'zh';
  const threads = record?.threads.filter((t) => t.messages.length).sort((a, b) => b.updatedAt - a.updatedAt) ?? [];
  if (!threads.length) return null;
  return (
    <div>
      <h2 className="font-serif text-2xl font-semibold text-[#1f2a44]">{title ?? (zh ? '我的追问' : 'My follow-ups')}</h2>
      <ul className="mt-3 space-y-2">
        {threads.map((t) => (
          <li key={t.id}>
            <button className="sheet flex w-full items-center gap-3 p-4 text-left" onClick={() => onOpen(t)} type="button">
              <MessageCircle aria-hidden className="size-5 shrink-0 text-[#c2402f]" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium text-[#1f2a44]">{t.anchor.label}</span>
                <span className="block truncate text-sm text-[#1f2a44]/55">{t.messages.filter((m) => m.role === 'user').slice(-1)[0]?.text}</span>
              </span>
              <ChevronRight aria-hidden className="size-4 text-[#1f2a44]/40" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------------- sheets: glossary term + follow-up thread ---------------- */

export interface OpenThread {
  id: string;
  recordId: string;
  title: string;
  context?: string;
  auto?: string;
}

/** Hook-like controller for the two sheets every module page uses. */
export function useModuleSheets() {
  const [term, setTerm] = useState<{ term: string; extra?: React.ReactNode } | null>(null);
  const [thread, setThread] = useState<OpenThread | null>(null);
  function openThread(recordId: string | null, anchor: Thread['anchor'], options: { context?: string; auto?: string } = {}) {
    if (!recordId) return;
    const id = ensureThread(recordId, anchor);
    if (id) setThread({ id, recordId, title: anchor.label, context: options.context, auto: options.auto });
  }
  return { term, setTerm, thread, setThread, openThread };
}

export function ModuleSheets({
  locale,
  scope,
  profiles,
  sheets,
  onAskTerm,
}: {
  locale: Locale;
  scope: GlossaryGroup[];
  profiles: Profile[];
  sheets: ReturnType<typeof useModuleSheets>;
  onAskTerm?: (term: string) => void;
}) {
  const zh = locale === 'zh';
  const { term, setTerm, thread, setThread } = sheets;
  const entry = term ? glossaryEntry(term.term, scope) : null;
  return (
    <GlossaryScope.Provider value={scope}>
      <Sheet
        label={term?.term ?? ''}
        onClose={() => setTerm(null)}
        open={Boolean(term)}
        title={
          term ? (
            <div>
              <p className="font-han text-2xl font-bold text-[#1f2a44]">{term.term}</p>
              {entry && !zh ? <p className="text-sm text-[#1f2a44]/60">{entry.en.name}</p> : null}
            </div>
          ) : null
        }
      >
        {term ? (
          <div className="space-y-4">
            {entry ? (
              <>
                <p className="font-serif text-lg leading-7 text-[#1f2a44]">{zh ? entry.zh.short : entry.en.short}</p>
                <p className="leading-7 text-[#1f2a44]/80">{zh ? entry.zh.body : entry.en.body}</p>
              </>
            ) : term.extra ? null : (
              <p className="text-[#1f2a44]/70">{zh ? '这个术语的释义还在整理中，可以直接追问。' : 'This term’s explanation is still being written. You can ask about it directly.'}</p>
            )}
            {term.extra}
            {onAskTerm ? (
              <button
                className="btn btn-seal w-full"
                onClick={() => {
                  const t = term.term;
                  setTerm(null);
                  onAskTerm(t);
                }}
                type="button"
              >
                <MessageCircle aria-hidden className="size-4" />
                {zh ? `问问「${term.term}」对我意味着什么` : `Ask what ${term.term} means for me`}
              </button>
            ) : null}
          </div>
        ) : null}
      </Sheet>
      <Sheet
        label={thread?.title ?? ''}
        onClose={() => setThread(null)}
        open={Boolean(thread)}
        title={
          <div className="min-w-0">
            <p className="text-xs text-[#1f2a44]/55">{zh ? '追问' : 'Follow-up'}</p>
            <p className="truncate font-semibold text-[#1f2a44]">{thread?.title}</p>
          </div>
        }
      >
        {thread ? (
          <ThreadView anchorContext={thread.context} autoQuestion={thread.auto} locale={locale} onTerm={(t) => setTerm({ term: t })} profiles={profiles} recordId={thread.recordId} threadId={thread.id} />
        ) : null}
      </Sheet>
    </GlossaryScope.Provider>
  );
}

export function ScopedArea({ scope, children }: { scope: GlossaryGroup[]; children: React.ReactNode }) {
  const parent = useGlossaryScope();
  return <GlossaryScope.Provider value={scope ?? parent}>{children}</GlossaryScope.Provider>;
}
