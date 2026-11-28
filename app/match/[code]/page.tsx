'use client';

import Link from '@/components/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { AppShell } from '@/components/app-shell';
import { MatchResult, type MatchPayload } from '@/components/match-result';
import { ProfileForm } from '@/components/profile-form';
import { useLocale, useProfiles } from '@/lib/client/store';
import type { Profile } from '@/lib/profile';

export default function InvitePage() {
  const params = useParams<{ code: string }>();
  const code = String(params?.code ?? '');
  const [locale] = useLocale();
  const zh = locale === 'zh';
  const { self, save } = useProfiles();
  const [state, setState] = useState<{ loading: boolean; inviterName?: string; result?: MatchPayload | null; error?: string }>({ loading: true });
  const [mine, setMine] = useState(false);

  useEffect(() => {
    let isMine = false;
    try {
      isMine = (JSON.parse(localStorage.getItem('ming:invites:v1') ?? '[]') as string[]).includes(code);
    } catch {
      isMine = false;
    }
    queueMicrotask(() => setMine(isMine));
    fetch(`/api/invites/${code}`)
      .then((r) => r.json() as Promise<{ inviterName?: string; result?: MatchPayload | null; error?: string }>)
      .then((body) => setState({ loading: false, ...body }))
      .catch(() => setState({ loading: false, error: 'Could not load this invite.' }));
  }, [code]);

  async function submit(profile: Profile) {
    const response = await fetch(`/api/invites/${code}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profile, locale }),
    });
    const body = (await response.json()) as { result?: MatchPayload; error?: string };
    if (!response.ok || !body.result) throw new Error(body.error ?? 'Could not compare.');
    if (!self) save({ ...profile, relation: 'self' });
    setState((current) => ({ ...current, result: body.result }));
  }

  return (
    <AppShell>
      {state.loading ? <div className="h-64 animate-pulse rounded-[1.75rem] bg-[#1f2a44]/8" /> : null}
      {state.error ? (
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#1f2a44]">{zh ? '这个邀请打不开' : 'This invite can’t be opened'}</h1>
          <p className="mt-2 text-[#1f2a44]/70">{zh ? '它可能已经过期（30 天），或者链接不完整。' : 'It may have expired (invites last 30 days), or the link is incomplete.'}</p>
          <Link className="btn btn-seal mt-6" href="/">{zh ? '去首页' : 'Go to MING'}</Link>
        </div>
      ) : null}

      {!state.loading && !state.error && state.result ? (
        <>
          <h1 className="mb-8 font-serif text-4xl font-semibold text-[#1f2a44]">{zh ? '你们的合盘' : 'Your match'}</h1>
          <MatchResult data={state.result} locale={locale} />
          {!self ? (
            <Link className="btn btn-seal mt-10" href="/me">{zh ? '看看我自己的命盘' : 'See my own chart'}</Link>
          ) : null}
        </>
      ) : null}

      {!state.loading && !state.error && !state.result ? (
        mine ? (
          <div>
            <h1 className="font-serif text-3xl font-semibold text-[#1f2a44]">{zh ? '还在等对方填写' : 'Waiting for them'}</h1>
            <p className="mt-2 text-[#1f2a44]/70">{zh ? '对方填好出生资料后，刷新这个页面就能看到结果。' : 'Once they add their birth details, refresh this page to see your result.'}</p>
          </div>
        ) : (
          <div>
            <h1 className="font-serif text-4xl leading-tight font-semibold text-[#1f2a44]">
              {zh ? `${state.inviterName}想看看你们的八字合不合` : `${state.inviterName} wants to see how your charts match`}
            </h1>
            <p className="mt-3 text-[#1f2a44]/70">
              {zh
                ? `填写你自己的出生资料。${state.inviterName}只会看到合盘结果，看不到你的生日、时间和城市。`
                : `Add your own birth details. ${state.inviterName} will see the match, never your birthday, time or city.`}
            </p>
            <div className="sheet mt-8 p-6">
              <ProfileForm compact fixedRelation="self" initial={self ?? undefined} locale={locale} onSubmit={submit} submitLabel={zh ? '看看我们的合盘' : 'See our match'} />
            </div>
          </div>
        )
      ) : null}
    </AppShell>
  );
}
