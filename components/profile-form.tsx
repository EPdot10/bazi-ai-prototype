'use client';

import { Check, LoaderCircle, MapPin } from 'lucide-react';
import { useState } from 'react';

import type { Locale } from '@/lib/client/store';
import type { Profile, Relation, SavedPlace } from '@/lib/profile';

const RELATIONS: Array<{ value: Relation; en: string; zh: string }> = [
  { value: 'self', en: 'Me', zh: '我自己' },
  { value: 'partner', en: 'Partner', zh: '伴侣' },
  { value: 'family', en: 'Family', zh: '家人' },
  { value: 'friend', en: 'Friend', zh: '朋友' },
  { value: 'colleague', en: 'Colleague', zh: '同事' },
  { value: 'other', en: 'Other', zh: '其他' },
];

export function relationLabel(relation: Relation, locale: Locale) {
  const item = RELATIONS.find((r) => r.value === relation);
  return item ? item[locale] : relation;
}

export async function lookupPlace(query: string): Promise<SavedPlace> {
  const response = await fetch('/api/place', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });
  const body = (await response.json()) as { place?: SavedPlace; error?: string };
  if (!response.ok || !body.place) throw new Error(body.error ?? 'City lookup failed.');
  const { label, latitude, longitude, ianaTimeZone } = body.place;
  return { label, latitude, longitude, ianaTimeZone };
}

export function ProfileForm({
  locale,
  initial,
  fixedRelation,
  askName = true,
  submitLabel,
  onSubmit,
  compact = false,
}: {
  locale: Locale;
  initial?: Partial<Profile>;
  fixedRelation?: Relation;
  askName?: boolean;
  submitLabel?: string;
  onSubmit: (profile: Profile) => void | Promise<void>;
  compact?: boolean;
}) {
  const zh = locale === 'zh';
  const [name, setName] = useState(initial?.name ?? '');
  const [relation, setRelation] = useState<Relation>(fixedRelation ?? initial?.relation ?? 'self');
  const [birthDate, setBirthDate] = useState(initial?.birthDate ?? '');
  const [timeConfidence, setTimeConfidence] = useState<Profile['timeConfidence']>(initial?.timeConfidence ?? 'exact');
  const [birthTime, setBirthTime] = useState(initial?.birthTime ?? '');
  const [city, setCity] = useState(initial?.place?.label ?? '');
  const [place, setPlace] = useState<SavedPlace | null>(initial?.place ?? null);
  const [gender, setGender] = useState<Profile['gender']>(initial?.gender ?? 'undisclosed');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: React.SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (!birthDate) return setError(zh ? '请填写出生日期。' : 'Add a birth date.');
    if (timeConfidence !== 'unknown' && !/^\d{2}:\d{2}$/.test(birthTime)) {
      return setError(zh ? '请填写出生时间，或选择「不知道」。' : 'Add a birth time, or choose “I don’t know”.');
    }
    if (!city.trim()) return setError(zh ? '请填写出生城市。' : 'Add the city of birth.');
    setBusy(true);
    try {
      const resolved = place && place.label === city ? place : await lookupPlace(city.trim());
      setPlace(resolved);
      setCity(resolved.label);
      const now = Date.now();
      await onSubmit({
        id: initial?.id ?? crypto.randomUUID(),
        name: name.trim() || (relation === 'self' ? (zh ? '我' : 'Me') : zh ? '未命名' : 'Someone'),
        relation,
        birthDate,
        birthTime: timeConfidence === 'unknown' ? undefined : birthTime,
        timeConfidence,
        gender,
        place: resolved,
        createdAt: initial?.createdAt ?? now,
        updatedAt: now,
      });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : zh ? '出了点问题，请重试。' : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className={compact ? 'space-y-4' : 'space-y-5'} noValidate onSubmit={handleSubmit}>
      {askName ? (
        <div className={fixedRelation ? '' : 'grid gap-4 sm:grid-cols-2'}>
          <div>
            <label className="label" htmlFor="pf-name">
              {zh ? '名字或昵称' : 'Name or nickname'}
            </label>
            <input autoComplete="off" className="field" id="pf-name" maxLength={40} onChange={(e) => setName(e.target.value)} placeholder={zh ? '例如：小雨' : 'e.g. Mia'} value={name} />
          </div>
          {fixedRelation ? null : (
            <div>
              <label className="label" htmlFor="pf-relation">
                {zh ? '这是谁' : 'Who is this'}
              </label>
              <select className="field" id="pf-relation" onChange={(e) => setRelation(e.target.value as Relation)} value={relation}>
                {RELATIONS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item[locale]}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      ) : null}

      <div>
        <label className="label" htmlFor="pf-date">
          {zh ? '出生日期' : 'Date of birth'}
        </label>
        <input className="field" id="pf-date" max="2100-12-31" min="1900-01-01" onChange={(e) => setBirthDate(e.target.value)} type="date" value={birthDate} />
      </div>

      <fieldset>
        <legend className="label">{zh ? '出生时间' : 'Time of birth'}</legend>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ['exact', zh ? '知道准确时间' : 'I know it'],
              ['approximate', zh ? '大概知道' : 'Roughly'],
              ['unknown', zh ? '不知道' : 'I don’t know'],
            ] as const
          ).map(([value, label]) => (
            <label
              className={`cursor-pointer rounded-full border px-3.5 py-2 text-sm transition-colors ${timeConfidence === value ? 'border-[#1f2a44] bg-[#1f2a44] text-[#f6f8f2]' : 'border-[#1f2a44]/20 hover:border-[#1f2a44]/50'}`}
              key={value}
            >
              <input checked={timeConfidence === value} className="sr-only" name="pf-confidence" onChange={() => setTimeConfidence(value)} type="radio" value={value} />
              {label}
            </label>
          ))}
        </div>
        {timeConfidence !== 'unknown' ? (
          <input aria-label={zh ? '出生时间' : 'Time of birth'} className="field mt-3 max-w-[12rem]" onChange={(e) => setBirthTime(e.target.value)} step={60} type="time" value={birthTime} />
        ) : (
          <p className="hint">{zh ? '没关系，我们会跳过依赖时辰的内容。' : 'That’s fine. We’ll skip anything that depends on the hour.'}</p>
        )}
      </fieldset>

      <div>
        <label className="label" htmlFor="pf-city">
          {zh ? '出生城市' : 'City of birth'}
        </label>
        <div className="relative">
          <MapPin aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#1f2a44]/45" />
          <input
            autoComplete="off"
            className="field pl-10"
            id="pf-city"
            onChange={(e) => {
              setCity(e.target.value);
              setPlace(null);
            }}
            placeholder={zh ? '例如：Sydney, Australia' : 'e.g. Kuala Lumpur, Malaysia'}
            value={city}
          />
          {place ? <Check aria-label={zh ? '已确认' : 'Confirmed'} className="absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-[#3f6b4b]" /> : null}
        </div>
        <p className="hint">
          {zh ? '城市用来确定当地时区和真太阳时，不代表你在哪里长大。' : 'Used for the local time zone and true solar time, nothing else.'}
        </p>
      </div>

      {!compact ? (
        <fieldset>
          <legend className="label">
            {zh ? '性别（可选）' : 'Gender (optional)'}
          </legend>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['female', zh ? '女' : 'Female'],
                ['male', zh ? '男' : 'Male'],
                ['undisclosed', zh ? '不说' : 'Prefer not to say'],
              ] as const
            ).map(([value, label]) => (
              <label
                className={`cursor-pointer rounded-full border px-3.5 py-2 text-sm transition-colors ${gender === value ? 'border-[#1f2a44] bg-[#1f2a44] text-[#f6f8f2]' : 'border-[#1f2a44]/20 hover:border-[#1f2a44]/50'}`}
                key={value}
              >
                <input checked={gender === value} className="sr-only" name="pf-gender" onChange={() => setGender(value)} type="radio" value={value} />
                {label}
              </label>
            ))}
          </div>
          <p className="hint">{zh ? '传统大运排法会用到性别，不影响日主。' : 'Traditional luck-cycle direction uses it. It does not change your Day Master.'}</p>
        </fieldset>
      ) : null}

      {error ? (
        <p className="rounded-xl bg-[#c2402f]/10 px-4 py-3 text-sm text-[#8f2b1f]" role="alert">
          {error}
        </p>
      ) : null}

      <button className="btn btn-seal w-full sm:w-auto" disabled={busy} type="submit">
        {busy ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : null}
        {submitLabel ?? (zh ? '保存' : 'Save')}
      </button>
    </form>
  );
}
