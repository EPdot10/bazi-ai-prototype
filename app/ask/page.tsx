'use client';

import Link from '@/components/link';
import { ArrowUp, LoaderCircle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { AppShell } from '@/components/app-shell';
import { Seal } from '@/components/art';
import { relationLabel } from '@/components/profile-form';
import { useLocale, useProfiles } from '@/lib/client/store';

interface Reply {
  answer: string;
  why: string;
  tryThis: string;
  followUps: string[];
  safety?: boolean;
}
type Message = { role: 'user'; content: string } | { role: 'assistant'; reply: Reply };

const THREAD_KEY = 'ming:ask-thread:v1';

export default function AskPage() {
  const [locale] = useLocale();
  const zh = locale === 'zh';
  const { profiles, self } = useProfiles();
  const [selected, setSelected] = useState<string[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!selected.length && self) queueMicrotask(() => setSelected([self.id]));
  }, [self, selected.length]);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(THREAD_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Message[];
        queueMicrotask(() => setMessages(parsed));
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(THREAD_KEY, JSON.stringify(messages.slice(-20)));
    } catch {
      // ignore
    }
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  const chosen = profiles.filter((p) => selected.includes(p.id));
  const two = chosen.length === 2;
  const suggestions = two
    ? zh
      ? ['我们吵架通常是因为什么？', '我们怎样相处更舒服？', '今年适合一起做大决定吗？']
      : ['What do we usually clash over?', 'How can we make daily life easier together?', 'Is this a good year for a big decision together?']
    : zh
      ? ['我适合什么样的工作环境？', '我在感情里最需要什么？', '2027 年我应该把重心放在哪里？']
      : ['What kind of work environment suits me?', 'What do I need most in a relationship?', 'Where should I put my energy in 2027?'];

  function toggle(id: string) {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : current.length >= 2 ? [current[1], id] : [...current, id],
    );
  }

  async function ask(question: string) {
    const text = question.trim();
    if (!text || busy) return;
    if (!chosen.length) {
      setError(zh ? '先选择要看谁的命盘。' : 'Choose whose chart to ask about first.');
      return;
    }
    setError('');
    setDraft('');
    const history = messages.slice(-6).map((m) =>
      m.role === 'user' ? { role: 'user', content: m.content } : { role: 'assistant', content: `${m.reply.answer}\n${m.reply.why}` },
    );
    setMessages((current) => [...current, { role: 'user', content: text }]);
    setBusy(true);
    try {
      const response = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profiles: chosen, question: text, locale, history }),
      });
      const body = (await response.json()) as { reply?: Reply; error?: string };
      if (!response.ok || !body.reply) throw new Error(body.error ?? 'No answer.');
      setMessages((current) => [...current, { role: 'assistant', reply: body.reply! }]);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : zh ? '暂时无法回答，请重试。' : 'No answer right now. Try again.');
    } finally {
      setBusy(false);
    }
  }

  if (!profiles.length) {
    return (
      <AppShell>
        <h1 className="font-serif text-4xl font-semibold text-[#1f2a44]">{zh ? '问一问' : 'Ask'}</h1>
        <p className="mt-3 text-[#1f2a44]/70">
          {zh ? '先建立你的命盘，回答才会针对你。' : 'Create your chart first so the answers are about you.'}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link className="btn btn-seal" href="/me">{zh ? '建立我的命盘' : 'Create my chart'}</Link>
          <a className="btn btn-ghost" href={`/question?lang=${locale}`}>{zh ? '或者：六爻起一卦' : 'Or cast a Six Yao hexagram'}</a>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-serif text-4xl font-semibold text-[#1f2a44]">{zh ? '问一问' : 'Ask'}</h1>
        <a className="text-sm font-medium text-[#1f2a44]/70 underline-offset-4 hover:underline" href={`/question?lang=${locale}`}>
          {zh ? '只想问一件具体的事？用六爻起一卦' : 'One specific question? Cast a Six Yao hexagram instead'}
        </a>
      </div>

      <fieldset className="mt-6">
        <legend className="text-sm font-semibold text-[#1f2a44]">{zh ? '看谁的命盘（最多两人）' : 'Whose chart (up to two)'}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {profiles.map((profile) => {
            const on = selected.includes(profile.id);
            return (
              <button
                aria-pressed={on}
                className={`rounded-full border px-3.5 py-2 text-sm transition-colors ${on ? 'border-[#1f2a44] bg-[#1f2a44] text-[#f6f8f2]' : 'border-[#1f2a44]/20 text-[#1f2a44]/80 hover:border-[#1f2a44]/50'}`}
                key={profile.id}
                onClick={() => toggle(profile.id)}
                type="button"
              >
                {profile.name}
                <span className={on ? 'text-white/60' : 'text-[#1f2a44]/45'}> · {relationLabel(profile.relation, locale)}</span>
              </button>
            );
          })}
          <Link className="rounded-full border border-dashed border-[#1f2a44]/30 px-3.5 py-2 text-sm text-[#1f2a44]/65 hover:border-[#1f2a44]/60" href="/people">
            {zh ? '+ 添加' : '+ Add someone'}
          </Link>
        </div>
      </fieldset>

      <section aria-live="polite" className="mt-8 space-y-6">
        {messages.length === 0 ? (
          <div className="sheet p-6">
            <p className="text-[#1f2a44]/75">{zh ? '可以这样问：' : 'Try asking:'}</p>
            <div className="mt-3 flex flex-col items-start gap-2">
              {suggestions.map((suggestion) => (
                <button className="text-left font-serif text-xl text-[#1f2a44] underline-offset-4 hover:underline" key={suggestion} onClick={() => ask(suggestion)} type="button">
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : null}
        {messages.map((message, index) =>
          message.role === 'user' ? (
            <p className="ml-auto max-w-[85%] rounded-3xl rounded-br-md bg-[#1f2a44] px-5 py-3 text-[#f6f8f2]" key={index}>
              {message.content}
            </p>
          ) : (
            <article className="flex gap-3" key={index}>
              <Seal className="mt-1 shrink-0" size={30} />
              <div className="min-w-0 flex-1">
                <p className="font-serif text-[1.2rem] leading-8 text-[#1f2a44]">{message.reply.answer}</p>
                {message.reply.why ? (
                  <details className="mt-3 rounded-2xl border border-[#1f2a44]/12 bg-[#f6f8f2] px-4 py-3">
                    <summary className="cursor-pointer text-sm font-semibold text-[#1f2a44]/75">{zh ? '为什么这么说' : 'Why the chart says this'}</summary>
                    <p className="mt-2 leading-7 text-[#1f2a44]/80">{message.reply.why}</p>
                  </details>
                ) : null}
                {message.reply.tryThis ? (
                  <p className="mt-3 border-l-2 border-[#3f6b4b] pl-4 text-[#1f2a44]/85">
                    <span className="font-semibold text-[#3f6b4b]">{zh ? '试试：' : 'Try this: '}</span>
                    {message.reply.tryThis}
                  </p>
                ) : null}
                {index === messages.length - 1 && message.reply.followUps.length ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {message.reply.followUps.map((q) => (
                      <button className="rounded-full border border-[#1f2a44]/20 px-3.5 py-1.5 text-sm text-[#1f2a44]/80 hover:border-[#1f2a44]/50" key={q} onClick={() => ask(q)} type="button">
                        {q}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </article>
          ),
        )}
        {busy ? (
          <p className="flex items-center gap-2 text-[#1f2a44]/60">
            <LoaderCircle aria-hidden className="size-4 animate-spin" />
            {zh ? '正在看命盘…' : 'Reading the chart…'}
          </p>
        ) : null}
        <div ref={endRef} />
      </section>

      {error ? <p className="mt-4 rounded-xl bg-[#c2402f]/10 px-4 py-3 text-sm text-[#8f2b1f]" role="alert">{error}</p> : null}

      <form
        className="sticky bottom-24 mt-8 flex items-end gap-2 rounded-[1.6rem] border border-[#1f2a44]/15 bg-[#f6f8f2] p-2 shadow-[0_18px_40px_-24px_rgb(31_42_68_/_40%)] md:bottom-6"
        onSubmit={(event) => {
          event.preventDefault();
          void ask(draft);
        }}
      >
        <label className="sr-only" htmlFor="ask-input">{zh ? '你的问题' : 'Your question'}</label>
        <textarea
          className="max-h-40 min-h-12 flex-1 resize-none bg-transparent px-3 py-3 text-[#1f2a44] outline-none placeholder:text-[#1f2a44]/40"
          id="ask-input"
          maxLength={600}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              void ask(draft);
            }
          }}
          placeholder={two ? (zh ? '问问你们两个…' : 'Ask about the two of you…') : zh ? '用自己的话问…' : 'Ask in your own words…'}
          rows={1}
          value={draft}
        />
        <button aria-label={zh ? '发送' : 'Send'} className="grid size-11 shrink-0 place-items-center rounded-full bg-[#c2402f] text-white disabled:opacity-40" disabled={busy || !draft.trim()} type="submit">
          <ArrowUp aria-hidden className="size-5" />
        </button>
      </form>
      <p className="mt-3 text-center text-xs text-[#1f2a44]/50">
        {messages.length ? (
          <button className="underline-offset-4 hover:underline" onClick={() => setMessages([])} type="button">{zh ? '清空对话' : 'Clear conversation'}</button>
        ) : null}
        {messages.length ? ' · ' : ''}
        {zh ? '回答由 AI 基于命盘生成，仅供反思参考。' : 'Answers are written by AI from the chart, for reflection only.'}
      </p>
    </AppShell>
  );
}
