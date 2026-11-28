'use client';

import Link from '@/components/link';
import { useState } from 'react';

import { AppShell } from '@/components/app-shell';
import { ProfileForm, relationLabel } from '@/components/profile-form';
import { useChart, useLocale, useProfiles, useSession } from '@/lib/client/store';
import { DAY_MASTERS, ELEMENT_META } from '@/lib/content/day-masters';
import type { Profile } from '@/lib/profile';

function PersonRow({ profile, locale, onEdit, onRemove }: { profile: Profile; locale: 'en' | 'zh'; onEdit: () => void; onRemove: () => void }) {
  const { chart } = useChart(profile);
  const zh = locale === 'zh';
  const dm = chart ? DAY_MASTERS.find((d) => d.stem === chart.dayMaster) : null;
  return (
    <li className="sheet flex items-center gap-4 p-4">
      <span
        className="font-han grid size-14 shrink-0 place-items-center rounded-2xl text-3xl font-bold text-[#f6f8f2]"
        lang="zh"
        style={{ background: dm ? ELEMENT_META[dm.element].color : '#1f2a44' }}
      >
        {dm?.stem ?? '·'}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-[#1f2a44]">{profile.name}</p>
        <p className="truncate text-sm text-[#1f2a44]/60">
          {relationLabel(profile.relation, locale)}
          {dm ? ` · ${dm[locale].title}, ${dm[locale].image}` : ''}
        </p>
      </div>
      <div className="flex shrink-0 gap-1 text-sm">
        <Link className="rounded-full px-3 py-2 text-[#1f2a44]/75 hover:bg-[#1f2a44]/6" href="/match">{zh ? '合盘' : 'Match'}</Link>
        <button className="rounded-full px-3 py-2 text-[#1f2a44]/75 hover:bg-[#1f2a44]/6" onClick={onEdit} type="button">{zh ? '编辑' : 'Edit'}</button>
        <button
          className="rounded-full px-3 py-2 text-[#8f2b1f]/80 hover:bg-[#c2402f]/8"
          onClick={() => {
            if (window.confirm(zh ? `删除${profile.name}的命盘？` : `Delete ${profile.name}'s chart?`)) onRemove();
          }}
          type="button"
        >
          {zh ? '删除' : 'Delete'}
        </button>
      </div>
    </li>
  );
}

export default function PeoplePage() {
  const [locale] = useLocale();
  const zh = locale === 'zh';
  const { profiles, save, remove } = useProfiles();
  const session = useSession();
  const [editing, setEditing] = useState<Profile | 'new' | null>(null);

  return (
    <AppShell>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-4xl font-semibold text-[#1f2a44]">{zh ? '亲友命盘' : 'People'}</h1>
          <p className="mt-2 text-[#1f2a44]/70">
            {zh ? '保存家人、伴侣和朋友的命盘，用来合盘或在「问一问」里一起问。' : 'Keep charts for the people in your life, to compare or to ask about together.'}
          </p>
        </div>
        {editing ? null : (
          <button className="btn btn-seal" onClick={() => setEditing('new')} type="button">
            {zh ? '添加一个人' : 'Add a person'}
          </button>
        )}
      </div>

      {editing ? (
        <section className="sheet mt-8 p-6">
          <h2 className="mb-5 font-serif text-2xl font-semibold text-[#1f2a44]">
            {editing === 'new' ? (zh ? '添加命盘' : 'New chart') : zh ? `编辑${editing.name}` : `Edit ${editing.name}`}
          </h2>
          <ProfileForm
            initial={editing === 'new' ? { relation: 'partner' } : editing}
            locale={locale}
            onSubmit={(profile) => {
              save(profile);
              setEditing(null);
            }}
          />
          <button className="mt-3 text-sm text-[#1f2a44]/60 underline-offset-4 hover:underline" onClick={() => setEditing(null)} type="button">
            {zh ? '取消' : 'Cancel'}
          </button>
          <p className="hint mt-4">
            {zh ? '请只添加你有权分享出生资料的人；更好的方式是用合盘邀请让对方自己填。' : 'Only add people who are happy for you to hold their birth details. Or use a match invite so they can enter their own.'}
          </p>
        </section>
      ) : null}

      <ul className="mt-8 space-y-3">
        {profiles.map((profile) => (
          <PersonRow key={profile.id} locale={locale} onEdit={() => setEditing(profile)} onRemove={() => remove(profile.id)} profile={profile} />
        ))}
      </ul>
      {!profiles.length && !editing ? (
        <p className="mt-8 text-[#1f2a44]/65">{zh ? '还没有命盘。从你自己开始吧。' : 'No charts yet. Start with your own.'}</p>
      ) : null}

      {session.authEnabled && !session.user && profiles.length ? (
        <p className="mt-10 rounded-2xl border border-[#b08d4a]/40 bg-[#b08d4a]/8 p-5 text-[#1f2a44]/80">
          {zh ? '这些命盘只保存在这台设备上。' : 'These charts live on this device only. '}
          <Link className="font-semibold text-[#c2402f] underline-offset-4 hover:underline" href="/login?next=/people">
            {zh ? '登录后可在其他设备同步' : 'Sign in to keep them on all your devices'}
          </Link>
        </p>
      ) : null}
    </AppShell>
  );
}
