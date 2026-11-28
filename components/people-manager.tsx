'use client';

import Link from '@/components/link';
import { useState } from 'react';

import { ProfileForm, relationLabel } from '@/components/profile-form';
import { useChart, useLocale, useProfiles } from '@/lib/client/store';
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
        <Link className="rounded-full px-3 py-2 text-[#1f2a44]/75 hover:bg-[#1f2a44]/6" href={`/bazi?p=${encodeURIComponent(profile.id)}`}>{zh ? '八字' : 'BaZi'}</Link>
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

export function PeopleManager() {
  const [locale] = useLocale();
  const zh = locale === 'zh';
  const { profiles, save, remove } = useProfiles();
  const [editing, setEditing] = useState<Profile | 'new' | null>(null);

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-[#1f2a44]">{zh ? '档案' : 'Profiles'}</h2>
          <p className="mt-1 text-sm text-[#1f2a44]/65">
            {zh ? '你和家人、伴侣、朋友的出生资料。所有板块都从这里取数据。' : 'Birth details for you and the people in your life. Every reading uses these.'}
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


    </section>
  );
}
