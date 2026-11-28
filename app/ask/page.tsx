'use client';

import { ArrowUp, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';

import { AppShell } from '@/components/app-shell';
import Link from '@/components/link';
import { relationLabel } from '@/components/profile-form';
import { ThreadView } from '@/components/thread-view';
import { recordsCollection, useLocale, useProfiles, useRecords, useSession } from '@/lib/client/store';
import type { MingRecord } from '@/lib/records';

export default function AskPage() {
  const [locale] = useLocale();
  const zh = locale === 'zh';
  const { profiles, self } = useProfiles();
  const records = useRecords();
  const session = useSession();
  const [selected, setSelected] = useState<string[]>([]);
  const [recordId, setRecordId] = useState<string | null>(null);
  const [pending, setPending] = useState<string | undefined>();
  const [draft, setDraft] = useState('');

  useEffect(() => {
    const r = new URLSearchParams(window.location.search).get('r');
    if (r) queueMicrotask(() => setRecordId(r));
  }, []);

  const record = records.find((r) => r.id === recordId) ?? null;
  const activeIds = record?.profileIds ?? (selected.length ? selected : self ? [self.id] : []);
  const chosen = profiles.filter((p) => activeIds.includes(p.id));
  const two = chosen.length === 2;
  const recent = records.filter((r) => r.module === 'ask' && r.id !== recordId).sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 5);
  const hasBazi = records.some((r) => r.module === 'bazi' && r.bazi?.reading && activeIds.includes(r.profileId ?? ''));

  function toggle(id: string) {
    if (record) return;
    const base = selected.length ? selected : self ? [self.id] : [];
    setSelected(base.includes(id) ? base.filter((x) => x !== id) : base.length >= 2 ? [base[1], id] : [...base, id]);
  }

  function start(question: string) {
    const q = question.trim();
    if (!q || !chosen.length) return;
    const now = Date.now();
    const rec: MingRecord = {
      id: crypto.randomUUID(),
      module: 'ask',
      profileId: chosen[0].id,
      profileIds: chosen.map((p) => p.id),
      title: q.slice(0, 48),
      locale,
      createdAt: now,
      updatedAt: now,
      threads: [{ id: crypto.randomUUID(), anchor: { kind: 'general', key: 'main', label: q.slice(0, 48) }, messages: [], updatedAt: now }],
    };
    recordsCollection.upsert(rec);
    setPending(q);
    setRecordId(rec.id);
    setDraft('');
    window.history.replaceState(null, '', `/ask?r=${rec.id}`);
  }

  const suggestions = two
    ? zh
      ? ['我们吵架通常是因为什么？', '我们怎样相处更舒服？', '今年适合一起做大决定吗？']
      : ['What do we usually clash over?', 'How can daily life feel easier together?', 'Is this a good year for a big decision together?']
    : zh
      ? ['我适合什么样的工作环境？', '我在感情里最需要什么？', '2027 年我应该把重心放在哪里？']
      : ['What kind of work environment suits me?', 'What do I need most in a relationship?', 'Where should I put my energy in 2027?'];

  if (!profiles.length) {
    return (
      <AppShell>
        <h1 className="font-serif text-4xl font-semibold text-[#1f2a44]">{zh ? '问' : 'Ask'}</h1>
        <p className="mt-3 text-[#1f2a44]/70">{zh ? '先建立你的命盘，回答才会针对你。' : 'Create your chart first so the answers are about you.'}</p>
        <Link className="btn btn-seal mt-6" href="/bazi">{zh ? '建立我的命盘' : 'Create my chart'}</Link>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="flex items-end justify-between gap-3">
        <h1 className="font-serif text-4xl font-semibold text-[#1f2a44]">{record ? record.title : zh ? '问' : 'Ask'}</h1>
        {record ? (
          <button
            className="btn btn-ghost min-h-9 shrink-0 px-3 text-sm"
            onClick={() => {
              setRecordId(null);
              setPending(undefined);
              window.history.replaceState(null, '', '/ask');
            }}
            type="button"
          >
            <Plus aria-hidden className="size-4" />
            {zh ? '新对话' : 'New'}
          </button>
        ) : null}
      </div>

      <fieldset className="mt-5" disabled={Boolean(record)}>
        <legend className="text-sm font-semibold text-[#1f2a44]">{record ? (zh ? '这段对话关于' : 'This conversation is about') : zh ? '问谁的命盘（最多两人）' : 'Whose chart (up to two)'}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {(record ? chosen : profiles).map((p) => {
            const on = activeIds.includes(p.id);
            return (
              <button
                aria-pressed={on}
                className={`rounded-full border px-3.5 py-2 text-sm ${on ? 'border-[#1f2a44] bg-[#1f2a44] text-[#f6f8f2]' : 'border-[#1f2a44]/20 text-[#1f2a44]/80'}`}
                key={p.id}
                onClick={() => toggle(p.id)}
                type="button"
              >
                {p.name}
                <span className={on ? 'text-white/60' : 'text-[#1f2a44]/45'}> · {relationLabel(p.relation, locale)}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {!record ? (
        <>
          <p className="mt-5 text-sm leading-6 text-[#1f2a44]/65">
            {hasBazi
              ? zh ? 'AI 会参考你的命盘、之前的八字解读、回看打分和追问记录来回答。' : 'The guide draws on your chart, earlier readings, your look-back ratings and past questions.'
              : zh ? '提示：先在八字板块生成解读，回答会更全面。' : 'Tip: write your BaZi reading first and answers become more complete.'}
          </p>
          <div className="sheet mt-4 p-5">
            <p className="text-sm text-[#1f2a44]/60">{zh ? '可以这样问：' : 'Try asking:'}</p>
            <div className="mt-2 flex flex-col items-start gap-2">
              {suggestions.map((s) => (
                <button className="text-left font-serif text-lg text-[#1f2a44] underline-offset-4 hover:underline" key={s} onClick={() => start(s)} type="button">
                  {s}
                </button>
              ))}
            </div>
          </div>
          <form
            className="mt-5 flex items-end gap-2 rounded-[1.4rem] border border-[#1f2a44]/15 bg-white p-1.5"
            onSubmit={(e) => {
              e.preventDefault();
              start(draft);
            }}
          >
            <label className="sr-only" htmlFor="ask-new">{zh ? '你的问题' : 'Your question'}</label>
            <textarea
              className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-3 py-2.5 outline-none placeholder:text-[#1f2a44]/40"
              id="ask-new"
              maxLength={600}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  start(draft);
                }
              }}
              placeholder={zh ? '用自己的话问…' : 'Ask in your own words…'}
              rows={1}
              value={draft}
            />
            <button aria-label={zh ? '发送' : 'Send'} className="grid size-10 shrink-0 place-items-center rounded-full bg-[#c2402f] text-white disabled:opacity-40" disabled={!draft.trim()} type="submit">
              <ArrowUp aria-hidden className="size-5" />
            </button>
          </form>
          {session.usage ? (
            <p className="mt-2 text-center text-xs text-[#1f2a44]/50">
              {zh ? `今日剩余免费追问 ${session.usage.remaining} / ${session.usage.limit} 次` : `${session.usage.remaining} of ${session.usage.limit} free questions left today`}
            </p>
          ) : null}
          {recent.length ? (
            <section className="mt-10">
              <h2 className="font-semibold text-[#1f2a44]">{zh ? '最近的对话' : 'Recent conversations'}</h2>
              <ul className="mt-3 divide-y divide-[#1f2a44]/10">
                {recent.map((r) => (
                  <li key={r.id}>
                    <button className="w-full py-3 text-left text-[#1f2a44]/85 hover:text-[#1f2a44]" onClick={() => setRecordId(r.id)} type="button">
                      {r.title}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      ) : (
        <div className="mt-6">
          <ThreadView autoQuestion={pending} locale={locale} profiles={chosen} recordId={record.id} threadId={record.threads[0].id} />
        </div>
      )}
    </AppShell>
  );
}
