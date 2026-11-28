'use client';

import { MessageCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { AppShell } from '@/components/app-shell';
import {
  createRecord,
  fetchModuleReading,
  findRecord,
  ModuleHeader,
  ModuleSheets,
  NeedProfile,
  patchRecord,
  ProfileSwitcher,
  ReadingBlock,
  ScopedArea,
  ThreadList,
  useModuleSheets,
} from '@/components/module-kit';
import { relationLabel } from '@/components/profile-form';
import type { FullBaziChart } from '@/lib/bazi/full';
import { loadFullChart } from '@/lib/client/charts';
import { useLocale, useProfiles, useRecords } from '@/lib/client/store';
import { ELEMENT_META } from '@/lib/content/day-masters';
import type { Profile } from '@/lib/profile';
import type { MingRecord } from '@/lib/records';
import {
  ANIMALS,
  animalOf,
  branchRelations,
  RELATION_META,
  STEM_ELEMENT,
  taiSui,
  TAI_SUI_META,
  yearGanZhi,
  type RelationKind,
} from '@/lib/zodiac';

const SCOPE = ['zodiac' as const, 'concept' as const];
const TONE: Record<string, string> = {
  good: 'bg-[#3f6b4b] text-white',
  mixed: 'bg-[#b08d4a] text-white',
  hard: 'bg-[#c2402f] text-white',
  neutral: 'bg-[#1f2a44]/10 text-[#1f2a44]/70',
};
const ROLE = {
  year: { zh: '外在', en: 'Outer', zhHint: '年柱：别人眼中的你', enHint: 'Year: how others see you' },
  month: { zh: '内在', en: 'Inner', zhHint: '月柱：家庭与内心驱动', enHint: 'Month: family and inner drive' },
  day: { zh: '真我', en: 'True self', zhHint: '日柱：自己与亲密关系', enHint: 'Day: the self and close partners' },
  hour: { zh: '秘密', en: 'Secret', zhHint: '时柱：私下的你与晚年', enHint: 'Hour: the private you, later life' },
} as const;

function zodiacRecord(profile: Profile, locale: 'en' | 'zh') {
  return (
    findRecord((r) => r.module === 'zodiac' && r.profileId === profile.id) ??
    createRecord({ module: 'zodiac', profileId: profile.id, title: locale === 'zh' ? `${profile.name}的生肖` : `${profile.name}'s zodiac`, locale })
  );
}

export default function ZodiacPage() {
  const [locale] = useLocale();
  const zh = locale === 'zh';
  const { profiles, self } = useProfiles();
  const records = useRecords();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const profile = profiles.find((p) => p.id === selectedId) ?? self ?? profiles[0] ?? null;
  const [chart, setChart] = useState<FullBaziChart | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'nature' | 'strengths' | 'love' | 'work'>('nature');
  const [lookupYear, setLookupYear] = useState('');
  const sheets = useModuleSheets();

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get('p');
    if (fromUrl) queueMicrotask(() => setSelectedId(fromUrl));
  }, []);

  useEffect(() => {
    if (!profile) return;
    let cancelled = false;
    loadFullChart(profile)
      .then((c) => !cancelled && setChart(c))
      .catch(() => !cancelled && setError(zh ? '排盘失败，请检查出生资料。' : 'Could not read the birth details.'));
    return () => {
      cancelled = true;
    };
  }, [profile, zh]);

  const record = useMemo<MingRecord | null>(() => (profile ? records.find((r) => r.module === 'zodiac' && r.profileId === profile.id) ?? null : null), [records, profile]);

  if (!profile) {
    return (
      <AppShell>
        <NeedProfile intro={zh ? '填写生日，看看你的属相、四柱里的四个生肖，以及今明两年和太岁的关系。' : 'Add a birthday to see your animal, the four animals hidden in your chart, and how you meet the coming years.'} locale={locale} title={zh ? '生肖' : 'Chinese zodiac'} />
      </AppShell>
    );
  }

  const yearPillar = chart?.pillars[0];
  const animal = yearPillar ? animalOf(yearPillar.branch) : null;
  const element = yearPillar ? STEM_ELEMENT[yearPillar.stem] : null;
  const thisYear = new Date().getFullYear();
  const others = profiles.filter((p) => p.id !== profile.id);

  async function generate() {
    if (!profile) return;
    setBusy(true);
    setError('');
    try {
      const reading = await fetchModuleReading('zodiac', { profiles: [profile], locale });
      const rec = zodiacRecord(profile, locale);
      patchRecord(rec.id, { reading, memo: animal ? `${yearPillar?.ganZhi} ${animal.en.name}` : '' });
    } catch {
      setError(zh ? '解读生成失败，请重试。' : 'The reading failed. Try again.');
    } finally {
      setBusy(false);
    }
  }

  function ask(anchor: Parameters<typeof sheets.openThread>[1], context?: string, auto?: string) {
    if (!profile) return;
    const rec = zodiacRecord(profile, locale);
    sheets.openThread(rec.id, anchor, { context, auto });
  }

  function openRelation(branch: string) {
    if (!animal) return;
    const kinds = branchRelations(animal.branch, branch);
    const other = animalOf(branch);
    const people = others.filter((p) => p.birthDate);
    sheets.setTerm({
      term: kinds[0] === 'none' ? (zh ? `${animal.zh.name}与${other.zh.name}` : `${animal.en.name} & ${other.en.name}`) : RELATION_META[kinds[0]].term || RELATION_META[kinds[0]].zh,
      extra: (
        <div className="space-y-3">
          <p className="font-han text-lg text-[#1f2a44]">
            {animal.glyph} · {other.glyph} — {kinds.map((k) => (zh ? RELATION_META[k].zh : RELATION_META[k].en)).join(' / ')}
          </p>
          {kinds.map((k) => (
            <p className="leading-7 text-[#1f2a44]/80" key={k}>{zh ? RELATION_META[k].zhText : RELATION_META[k].enText}</p>
          ))}
          {people.length ? <p className="text-sm text-[#1f2a44]/55">{zh ? '想看具体某个人？去「恋爱关系」合盘更准确。' : 'For a specific person, the Love reading compares full charts.'}</p> : null}
        </div>
      ),
    });
  }

  return (
    <AppShell wide>
      <ScopedArea scope={SCOPE}>
        <ModuleHeader crumb={zh ? '生肖' : 'Zodiac'} locale={locale} subtitle={`${profile.birthDate} · ${profile.place.label}`} title={zh ? `${profile.name}的生肖` : `${profile.name}'s zodiac`}>
          <ProfileSwitcher locale={locale} onSelect={(id) => (setSelectedId(id), setChart(null))} profiles={profiles} selectedId={profile.id} />
        </ModuleHeader>

        {!chart || !animal || !element ? (
          <div className="mt-6 h-80 animate-pulse rounded-[1.5rem] bg-[#1f2a44]/8" />
        ) : (
          <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
            <section className="min-w-0 space-y-6">
              {/* Hero */}
              <div className="sheet relative overflow-hidden p-6" style={{ background: `linear-gradient(140deg, ${ELEMENT_META[element].soft}, #f6f8f2 70%)` }}>
                <div className="flex items-center gap-5">
                  <span className="font-han grid size-28 shrink-0 place-items-center rounded-full text-7xl font-bold text-[#f6f8f2] shadow-[inset_0_0_0_6px_rgba(255,255,255,0.18)]" lang="zh" style={{ background: ELEMENT_META[element].color }}>
                    {animal.glyph}
                  </span>
                  <div className="min-w-0">
                    <p className="font-han text-sm text-[#1f2a44]/60">{yearPillar!.ganZhi}{zh ? '年' : ''}</p>
                    <h2 className="font-serif text-3xl font-semibold text-[#1f2a44]">
                      {zh ? `${ELEMENT_META[element].zh}${animal.zh.name}` : `${ELEMENT_META[element].en} ${animal.en.name}`}
                    </h2>
                    <p className="mt-1 text-[#1f2a44]/75">{animal[locale].keywords}</p>
                    <p className="mt-2 text-xs text-[#1f2a44]/55">
                      {zh ? (animal.yinYang === 'yang' ? '阳' : '阴') : animal.yinYang === 'yang' ? 'Yang' : 'Yin'} · {zh ? '时辰' : 'Hours'} {animal.hours}
                    </p>
                  </div>
                </div>
                {Number(profile.birthDate.slice(5, 7)) <= 2 ? (
                  <button className="mt-4 text-left text-xs text-[#1f2a44]/60 underline decoration-dotted underline-offset-4" onClick={() => sheets.setTerm({ term: '立春' })} type="button">
                    {zh ? '一二月出生：属相以立春为界，已按立春计算。' : 'Born in Jan/Feb: your animal follows Li Chun (about 4 Feb), already applied.'}
                  </button>
                ) : null}
              </div>

              {/* Traits */}
              <div className="sheet p-5">
                <div className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1" role="tablist">
                  {(
                    [
                      ['nature', zh ? '性格' : 'Nature'],
                      ['strengths', zh ? '优势与盲点' : 'Strengths'],
                      ['love', zh ? '感情' : 'Love'],
                      ['work', zh ? '事业' : 'Work'],
                    ] as const
                  ).map(([key, label]) => (
                    <button aria-selected={tab === key} className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm ${tab === key ? 'bg-[#1f2a44] text-[#f6f8f2]' : 'text-[#1f2a44]/65'}`} key={key} onClick={() => setTab(key)} role="tab" type="button">
                      {label}
                    </button>
                  ))}
                </div>
                <div className="mt-4 leading-7 text-[#1f2a44]/85" role="tabpanel">
                  {tab === 'nature' ? <p>{animal[locale].nature}</p> : null}
                  {tab === 'strengths' ? (
                    <>
                      <p><span className="font-semibold text-[#3f6b4b]">{zh ? '优势：' : 'Strengths: '}</span>{animal[locale].strengths}</p>
                      <p className="mt-2"><span className="font-semibold text-[#c2402f]">{zh ? '留意：' : 'Watch for: '}</span>{animal[locale].watch}</p>
                    </>
                  ) : null}
                  {tab === 'love' ? <p>{animal[locale].love}</p> : null}
                  {tab === 'work' ? <p>{animal[locale].work}</p> : null}
                </div>
              </div>

              {/* Four animals */}
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#1f2a44]">{zh ? '命盘里的四个生肖' : 'The four animals in your chart'}</h2>
                <p className="mt-1 text-sm text-[#1f2a44]/60">{zh ? '属相只看出生年。完整八字里，月、日、时也各有一个生肖。' : 'Your sign comes from the year. A full chart also has an animal for the month, day and hour.'}</p>
                <ul className="mt-3 grid grid-cols-4 gap-2">
                  {chart.pillars.map((p) => {
                    const an = animalOf(p.branch);
                    const role = ROLE[p.key];
                    return (
                      <li key={p.key}>
                        <button
                          className="sheet flex w-full flex-col items-center p-3 text-center"
                          onClick={() =>
                            ask(
                              { kind: 'section', key: `animal-${p.key}`, label: zh ? `${role.zh}生肖：${an.zh.name}` : `${role.en} animal: ${an.en.name}` },
                              zh ? role.zhHint : role.enHint,
                              zh ? `我${role.zh}的生肖是${an.zh.name}（${p.branch}），这说明了什么？` : `My ${role.en.toLowerCase()} animal is the ${an.en.name} (${p.branch}). What does that say about me?`,
                            )
                          }
                          type="button"
                        >
                          <span className="text-[11px] text-[#1f2a44]/55">{zh ? role.zh : role.en}</span>
                          <span className="font-han text-3xl font-bold text-[#1f2a44]">{an.glyph}</span>
                          <span className="text-xs text-[#1f2a44]/60">{zh ? an.zh.name : an.en.name}</span>
                        </button>
                      </li>
                    );
                  })}
                  {!chart.timeKnown ? (
                    <li className="grid place-items-center rounded-2xl border border-dashed border-[#1f2a44]/20 p-3 text-center text-[11px] text-[#1f2a44]/50">{zh ? '时辰未知' : 'Hour unknown'}</li>
                  ) : null}
                </ul>
              </div>

              {/* Tai Sui */}
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#1f2a44]">
                  <button className="hover:underline" onClick={() => sheets.setTerm({ term: '太岁' })} type="button">{zh ? '流年太岁' : 'You and the coming years'}</button>
                </h2>
                <ul className="mt-3 space-y-2">
                  {[thisYear, thisYear + 1, thisYear + 2].map((y) => {
                    const gz = yearGanZhi(y);
                    const ya = animalOf(gz[1]);
                    const kinds = taiSui(animal.branch, gz[1]);
                    return (
                      <li key={y}>
                        <button
                          className="sheet flex w-full items-start gap-4 p-4 text-left"
                          onClick={() =>
                            ask(
                              { kind: 'section', key: `taisui-${y}`, label: zh ? `${y} ${gz}${ya.zh.name}年` : `${y}, Year of the ${ya.en.name}` },
                              kinds.map((k) => TAI_SUI_META[k].zh).join('、'),
                              zh ? `${y}年${gz}，我属${animal.zh.name}，${kinds.map((k) => TAI_SUI_META[k].zh).join('、')}，要注意什么？` : `In ${y} (${gz}, ${ya.en.name}) as a ${animal.en.name}, what should I focus on?`,
                            )
                          }
                          type="button"
                        >
                          <span className="font-han grid size-12 shrink-0 place-items-center rounded-2xl bg-[#1f2a44] text-2xl text-[#f6f8f2]">{ya.glyph}</span>
                          <span className="min-w-0 flex-1">
                            <span className="flex flex-wrap items-center gap-2">
                              <span className="font-semibold text-[#1f2a44]">{y} {gz}</span>
                              {kinds.map((k) => (
                                <span className={`rounded-full px-2 py-0.5 text-[11px] ${TONE[TAI_SUI_META[k].tone]}`} key={k}>{zh ? TAI_SUI_META[k].zh : TAI_SUI_META[k].en}</span>
                              ))}
                            </span>
                            <span className="mt-1 block text-sm leading-6 text-[#1f2a44]/75">{kinds.map((k) => (zh ? TAI_SUI_META[k].zhText : TAI_SUI_META[k].enText)).join(' ')}</span>
                          </span>
                          <MessageCircle aria-hidden className="mt-1 size-4 shrink-0 text-[#1f2a44]/35" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Compatibility */}
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#1f2a44]">{zh ? '和十二生肖的关系' : 'You and the twelve signs'}</h2>
                <ul className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
                  {ANIMALS.map((x) => {
                    const kinds: RelationKind[] = branchRelations(animal.branch, x.branch);
                    const main = kinds[0];
                    return (
                      <li key={x.branch}>
                        <button className="flex w-full flex-col items-center rounded-2xl border border-[#1f2a44]/10 bg-[#f6f8f2] p-2.5" onClick={() => openRelation(x.branch)} type="button">
                          <span className="font-han text-2xl text-[#1f2a44]">{x.glyph}</span>
                          <span className="text-[11px] text-[#1f2a44]/55">{zh ? x.zh.name : x.en.name}</span>
                          <span className={`mt-1 rounded-full px-1.5 py-0.5 text-[10px] ${TONE[RELATION_META[main].tone]}`}>{zh ? RELATION_META[main].zh : RELATION_META[main].en}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                {others.length ? (
                  <ul className="mt-4 space-y-2">
                    {others.map((p) => (
                      <PersonSign animalBranch={animal.branch} key={p.id} locale={locale} person={p} />
                    ))}
                  </ul>
                ) : null}
              </div>

              {/* Lookup */}
              <div className="sheet p-5">
                <label className="label" htmlFor="zodiac-year">{zh ? '查任意年份的生肖' : 'Look up any year'}</label>
                <input className="field mt-2" id="zodiac-year" inputMode="numeric" maxLength={4} onChange={(e) => setLookupYear(e.target.value.replace(/\D/g, ''))} placeholder="1990" value={lookupYear} />
                {lookupYear.length === 4 ? (
                  (() => {
                    const gz = yearGanZhi(Number(lookupYear));
                    const x = animalOf(gz[1]);
                    const el = STEM_ELEMENT[gz[0]];
                    const kinds = branchRelations(animal.branch, x.branch);
                    return (
                      <p className="mt-3 leading-7 text-[#1f2a44]/85">
                        <span className="font-han text-xl">{x.glyph}</span> {lookupYear} {gz}：{zh ? `${ELEMENT_META[el].zh}${x.zh.name}` : `${ELEMENT_META[el].en} ${x.en.name}`} ·{' '}
                        {zh ? `与你${kinds.map((k) => RELATION_META[k].zh).join('、')}` : `with you: ${kinds.map((k) => RELATION_META[k].en).join(', ')}`}
                        <span className="block text-xs text-[#1f2a44]/50">{zh ? '1–2 月初出生的人可能属上一年的生肖（以立春为界）。' : 'People born before about 4 Feb belong to the previous year’s animal.'}</span>
                      </p>
                    );
                  })()
                ) : null}
              </div>
            </section>

            <section className="min-w-0 space-y-8">
              <ReadingBlock
                busy={busy}
                cta={zh ? '生成生肖解读' : 'Write my zodiac reading'}
                error={error}
                icons={{ nature: '性', love: '情', work: '业', thisYear: '今', nextYear: '明', advice: '行' }}
                intro={zh ? '结合四个生肖、太岁和你已有的八字记录，每个结论都写出依据。' : 'Uses your four animals, the Tai Sui years and anything you have already read in BaZi, with the basis for every point.'}
                introTitle={zh ? '不只是属相性格' : 'More than a sun-sign style blurb'}
                label={zh ? 'AI 生肖解读' : 'AI zodiac reading'}
                locale={locale}
                onAsk={(anchor, context) => ask(anchor, context)}
                onGenerate={generate}
                onTerm={(t) => sheets.setTerm({ term: t })}
                reading={record?.reading}
              />
              <ThreadList locale={locale} onOpen={(t) => record && sheets.setThread({ id: t.id, recordId: record.id, title: t.anchor.label })} record={record} />
            </section>
          </div>
        )}
        <ModuleSheets locale={locale} profiles={[profile]} scope={SCOPE} sheets={sheets} />
      </ScopedArea>
    </AppShell>
  );
}

function PersonSign({ person, animalBranch, locale }: { person: Profile; animalBranch: string; locale: 'en' | 'zh' }) {
  const zh = locale === 'zh';
  const [branch, setBranch] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    loadFullChart(person)
      .then((c) => !cancelled && setBranch(c.pillars[0].branch))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [person]);
  if (!branch) return null;
  const x = animalOf(branch);
  const kinds = branchRelations(animalBranch, branch);
  return (
    <li className="flex items-center gap-3 rounded-2xl border border-[#1f2a44]/10 bg-white/50 px-4 py-3">
      <span className="font-han text-2xl">{x.glyph}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium text-[#1f2a44]">{person.name} · {relationLabel(person.relation, locale)}</span>
        <span className="block text-sm text-[#1f2a44]/60">{zh ? `属${x.zh.name}，与你${kinds.map((k) => RELATION_META[k].zh).join('、')}` : `${x.en.name}: ${kinds.map((k) => RELATION_META[k].en).join(', ')}`}</span>
      </span>
    </li>
  );
}
