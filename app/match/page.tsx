'use client';

import Link from '@/components/link';
import { Copy, LoaderCircle, Send } from 'lucide-react';
import { useEffect, useState } from 'react';

import { AppShell } from '@/components/app-shell';
import { MatchResult, type MatchPayload } from '@/components/match-result';
import { relationLabel } from '@/components/profile-form';
import { useLocale, useProfiles } from '@/lib/client/store';

const TYPES = [
  { value: 'partner', en: 'Romantic', zh: '恋爱' },
  { value: 'friend', en: 'Friendship', zh: '友情' },
  { value: 'family', en: 'Family', zh: '亲情' },
  { value: 'colleague', en: 'Work', zh: '工作' },
];

export default function MatchPage() {
  const [locale] = useLocale();
  const zh = locale === 'zh';
  const { profiles, self } = useProfiles();
  const [aId, setAId] = useState('');
  const [bId, setBId] = useState('');
  const [type, setType] = useState('partner');
  const [result, setResult] = useState<MatchPayload | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [inviteLink, setInviteLink] = useState('');
  const [inviting, setInviting] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      if (!aId && profiles.length) setAId(self?.id ?? profiles[0].id);
      if (!bId && profiles.length > 1) {
        const other = profiles.find((p) => p.id !== (self?.id ?? profiles[0].id));
        if (other) {
          setBId(other.id);
          if (['partner', 'friend', 'family', 'colleague'].includes(other.relation)) setType(other.relation);
        }
      }
    });
  }, [profiles, self, aId, bId]);

  async function compare() {
    const a = profiles.find((p) => p.id === aId);
    const b = profiles.find((p) => p.id === bId);
    if (!a || !b || a.id === b.id) {
      setError(zh ? '请选择两个不同的人。' : 'Choose two different people.');
      return;
    }
    setBusy(true);
    setError('');
    setResult(null);
    try {
      const response = await fetch('/api/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ a, b, locale, relationship: type }),
      });
      const body = (await response.json()) as MatchPayload & { error?: string };
      if (!response.ok) throw new Error(body.error);
      setResult(body);
    } catch (caught) {
      setError(caught instanceof Error && caught.message ? caught.message : zh ? '合盘失败，请重试。' : 'Could not compare. Try again.');
    } finally {
      setBusy(false);
    }
  }

  async function createInvite() {
    if (!self) return;
    setInviting(true);
    setError('');
    try {
      const response = await fetch('/api/invites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile: self, locale }),
      });
      const body = (await response.json()) as { code?: string; error?: string };
      if (!response.ok || !body.code) throw new Error(body.error);
      const link = `${window.location.origin}/match/${body.code}`;
      setInviteLink(link);
      try {
        const saved = JSON.parse(localStorage.getItem('ming:invites:v1') ?? '[]') as string[];
        localStorage.setItem('ming:invites:v1', JSON.stringify([body.code, ...saved].slice(0, 20)));
      } catch {
        // optional
      }
    } catch (caught) {
      setError(caught instanceof Error && caught.message ? caught.message : zh ? '创建邀请失败。' : 'Could not create the invite.');
    } finally {
      setInviting(false);
    }
  }

  async function shareInvite() {
    const text = zh ? `${self?.name}邀请你看看你们的八字合盘。` : `${self?.name} wants to see how your BaZi charts match.`;
    if (navigator.share) {
      try {
        await navigator.share({ text, url: inviteLink });
        return;
      } catch {
        return;
      }
    }
    await navigator.clipboard?.writeText(`${text} ${inviteLink}`);
  }

  return (
    <AppShell>
      <h1 className="font-serif text-4xl font-semibold text-[#1f2a44]">{zh ? '合盘' : 'Match'}</h1>
      <p className="mt-2 text-[#1f2a44]/70">
        {zh ? '看看两个人的八字怎样相处。恋人、朋友、家人、同事都可以。' : 'See how two BaZi charts meet: partners, friends, family or colleagues.'}
      </p>

      <section className="sheet mt-8 p-6">
        <h2 className="font-serif text-2xl font-semibold text-[#1f2a44]">{zh ? '邀请对方自己填' : 'Invite them to fill it in'}</h2>
        <p className="mt-1 text-[#1f2a44]/70">
          {zh ? '不知道对方的出生时间？发个链接，让 TA 自己填。你们会看到同一份结果，TA 的出生资料不会给你看到。' : 'Don’t know their birth time? Send a link and they enter their own. You both see the same result, and you never see their birth details.'}
        </p>
        {self ? (
          inviteLink ? (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <code className="min-w-0 flex-1 truncate rounded-xl bg-[#1f2a44]/6 px-4 py-3 text-sm">{inviteLink}</code>
              <button className="btn btn-seal" onClick={shareInvite} type="button">
                <Send aria-hidden className="size-4" />
                {zh ? '发送' : 'Send'}
              </button>
              <button className="btn btn-ghost" onClick={() => navigator.clipboard?.writeText(inviteLink)} type="button">
                <Copy aria-hidden className="size-4" />
                {zh ? '复制' : 'Copy'}
              </button>
              <p className="hint w-full">{zh ? '链接 30 天内有效。对方完成后，你再打开这个链接就能看到结果。' : 'The link works for 30 days. Open it again after they finish to see your result.'}</p>
            </div>
          ) : (
            <button className="btn btn-seal mt-4" disabled={inviting} onClick={createInvite} type="button">
              {inviting ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : null}
              {zh ? '生成邀请链接' : 'Create invite link'}
            </button>
          )
        ) : (
          <Link className="btn btn-seal mt-4" href="/me">{zh ? '先建立我的命盘' : 'Create my chart first'}</Link>
        )}
      </section>

      <section className="mt-8">
        <h2 className="font-serif text-2xl font-semibold text-[#1f2a44]">{zh ? '或者，用已保存的命盘' : 'Or compare two saved charts'}</h2>
        {profiles.length < 2 ? (
          <p className="mt-2 text-[#1f2a44]/70">
            {zh ? '你需要至少两个命盘。' : 'You need at least two charts. '}
            <Link className="font-medium text-[#c2402f] underline-offset-4 hover:underline" href="/people">{zh ? '添加亲友' : 'Add someone'}</Link>
          </p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {(
              [
                [zh ? '第一个人' : 'First person', aId, setAId],
                [zh ? '第二个人' : 'Second person', bId, setBId],
              ] as const
            ).map(([label, value, setter]) => (
              <div key={label}>
                <label className="label" htmlFor={`m-${label}`}>{label}</label>
                <select className="field" id={`m-${label}`} onChange={(e) => setter(e.target.value)} value={value}>
                  <option value="">{zh ? '选择…' : 'Choose…'}</option>
                  {profiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({relationLabel(p.relation, locale)})
                    </option>
                  ))}
                </select>
              </div>
            ))}
            <div>
              <label className="label" htmlFor="m-type">{zh ? '关系' : 'Relationship'}</label>
              <select className="field" id="m-type" onChange={(e) => setType(e.target.value)} value={type}>
                {TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t[locale]}</option>
                ))}
              </select>
            </div>
            <button className="btn btn-ink sm:col-span-3 sm:justify-self-start" disabled={busy} onClick={compare} type="button">
              {busy ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : null}
              {zh ? '开始合盘' : 'Compare charts'}
            </button>
          </div>
        )}
      </section>

      {error ? <p className="mt-6 rounded-xl bg-[#c2402f]/10 px-4 py-3 text-sm text-[#8f2b1f]" role="alert">{error}</p> : null}
      {result ? (
        <div className="mt-10">
          <MatchResult data={result} locale={locale} />
        </div>
      ) : null}
    </AppShell>
  );
}
