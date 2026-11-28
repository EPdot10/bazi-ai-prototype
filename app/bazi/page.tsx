'use client';

import { ChevronRight, LoaderCircle, MessageCircle, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { AppShell } from '@/components/app-shell';
import { BaziChartGrid } from '@/components/bazi-chart';
import { ElementBar } from '@/components/day-master-card';
import Link from '@/components/link';
import { ELEMENT_OF } from '@/components/pillars';
import { ProfileForm, relationLabel } from '@/components/profile-form';
import { ReasoningSteps } from '@/components/reasoning';
import { Sheet } from '@/components/sheet';
import { ThreadView, ensureThread } from '@/components/thread-view';
import { recordsCollection, useLocale, useProfiles, useRecords } from '@/lib/client/store';
import type { FullBaziChart } from '@/lib/bazi/full';
import { DAY_MASTERS, ELEMENT_META } from '@/lib/content/day-masters';
import { glossaryEntry } from '@/lib/content/glossary';
import type { Profile } from '@/lib/profile';
import type { BaziReading, MingRecord, PastWindow, ReadingSection, Thread } from '@/lib/records';

const chartCache = new Map<string, FullBaziChart>();

async function loadFullChart(profile: Profile) {
  const key = [profile.birthDate, profile.birthTime, profile.timeConfidence, profile.gender, profile.place.latitude, profile.place.longitude].join('|');
  const hit = chartCache.get(key);
  if (hit) return hit;
  const response = await fetch('/api/bazi/chart', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(profile) });
  const body = (await response.json()) as { chart?: FullBaziChart; error?: string };
  if (!body.chart) throw new Error(body.error ?? 'Chart failed');
  chartCache.set(key, body.chart);
  return body.chart;
}

function baziRecordFor(profile: Profile, locale: 'en' | 'zh'): MingRecord {
  const existing = recordsCollection.read().find((r) => r.module === 'bazi' && r.profileId === profile.id);
  if (existing) return existing;
  const now = Date.now();
  const record: MingRecord = {
    id: crypto.randomUUID(),
    module: 'bazi',
    profileId: profile.id,
    title: locale === 'zh' ? `${profile.name}的八字` : `${profile.name}'s BaZi`,
    locale,
    createdAt: now,
    updatedAt: now,
    bazi: {},
    threads: [],
  };
  return recordsCollection.upsert(record);
}

function patchBazi(recordId: string, patch: Partial<NonNullable<MingRecord['bazi']>>) {
  const record = recordsCollection.read().find((r) => r.id === recordId);
  if (!record) return;
  recordsCollection.upsert({ ...record, bazi: { ...record.bazi, ...patch } });
}

const SECTION_ICONS: Record<string, string> = { pattern: '格', character: '性', career: '业', wealth: '财', love: '情', luck: '运' };

export default function BaziPage() {
  const [locale] = useLocale();
  const zh = locale === 'zh';
  const { profiles, self, save } = useProfiles();
  const records = useRecords();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const profile = profiles.find((p) => p.id === selectedId) ?? self ?? profiles[0] ?? null;
  const [chart, setChart] = useState<FullBaziChart | null>(null);
  const [chartError, setChartError] = useState('');
  const [term, setTerm] = useState<{ term: string; where?: string } | null>(null);
  const [thread, setThread] = useState<{ id: string; recordId: string; title: string; context?: string; auto?: string } | null>(null);
  const [busy, setBusy] = useState<'' | 'reading' | 'past'>('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get('p');
    if (fromUrl) queueMicrotask(() => setSelectedId(fromUrl));
  }, []);

  useEffect(() => {
    if (!profile) return;
    let cancelled = false;
    loadFullChart(profile)
      .then((c) => !cancelled && (setChart(c), setChartError('')))
      .catch(() => !cancelled && setChartError(zh ? '排盘失败，请检查出生资料。' : 'Could not calculate this chart. Check the birth details.'));
    return () => {
      cancelled = true;
    };
  }, [profile, zh]);

  const record = useMemo(
    () => (profile ? records.find((r) => r.module === 'bazi' && r.profileId === profile.id) ?? null : null),
    [records, profile],
  );
  const reading = record?.bazi?.reading;
  const past = record?.bazi?.past;

  const openTerm = useCallback((t: string, where?: string) => setTerm({ term: t, where }), []);

  function openThread(anchor: Thread['anchor'], options: { context?: string; auto?: string } = {}) {
    if (!profile) return;
    const rec = baziRecordFor(profile, locale);
    const id = ensureThread(rec.id, anchor);
    if (id) setThread({ id, recordId: rec.id, title: anchor.label, context: options.context, auto: options.auto });
  }

  async function generateReading() {
    if (!profile) return;
    setBusy('reading');
    setError('');
    try {
      const response = await fetch('/api/bazi/reading', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ profile, locale }) });
      const body = (await response.json()) as { reading?: BaziReading; error?: string };
      if (!response.ok || !body.reading) throw new Error(body.error);
      const rec = baziRecordFor(profile, locale);
      patchBazi(rec.id, { reading: body.reading });
    } catch (caught) {
      setError(caught instanceof Error && caught.message ? caught.message : zh ? '解读生成失败，请重试。' : 'The reading failed. Try again.');
    } finally {
      setBusy('');
    }
  }

  async function generatePast() {
    if (!profile) return;
    setBusy('past');
    setError('');
    try {
      const response = await fetch('/api/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          birthDate: profile.birthDate,
          birthTime: profile.birthTime ?? '',
          birthTimeConfidence: profile.timeConfidence,
          birthPlace: profile.place.label.slice(0, 100),
          gender: profile.gender ?? 'undisclosed',
          locale,
          phase: 'past',
        }),
      });
      const body = (await response.json()) as { interpretation?: { pastPatterns?: Array<Record<string, string>> }; error?: string };
      const patterns = body.interpretation?.pastPatterns;
      if (!response.ok || !patterns?.length) throw new Error(body.error);
      const windows: PastWindow[] = patterns.map((p) => ({
        period: p.period ?? '',
        headline: p.headline ?? '',
        checkableEvent: p.checkableEvent ?? '',
        narrative: p.narrative ?? '',
        basis: p.basis ?? '',
      }));
      const rec = baziRecordFor(profile, locale);
      patchBazi(rec.id, { past: windows });
    } catch (caught) {
      setError(caught instanceof Error && caught.message ? caught.message : zh ? '回看生成失败，请重试。' : 'Could not create the look-back. Try again.');
    } finally {
      setBusy('');
    }
  }

  function rate(index: number, rating: PastWindow['rating']) {
    if (!record?.bazi?.past) return;
    const nextPast = record.bazi.past.map((w, i) => (i === index ? { ...w, rating } : w));
    patchBazi(record.id, { past: nextPast });
  }

  if (!profile) {
    return (
      <AppShell>
        <h1 className="font-serif text-4xl font-semibold text-[#1f2a44]">{zh ? '八字排盘' : 'BaZi chart'}</h1>
        <p className="mt-2 text-[#1f2a44]/70">{zh ? '先填写出生资料，生成你的完整八字命盘。' : 'Add birth details to see your full Four Pillars chart.'}</p>
        <div className="sheet mt-6 p-6">
          <ProfileForm fixedRelation="self" locale={locale} onSubmit={(p) => void save({ ...p, relation: 'self' })} submitLabel={zh ? '排盘' : 'Calculate my chart'} />
        </div>
      </AppShell>
    );
  }

  const dm = chart ? DAY_MASTERS.find((d) => d.stem === chart.dayMaster) : null;
  const strengthText =
    chart?.seasonalStrength === 'supported' ? (zh ? '得令偏强' : 'strong in season') : chart?.seasonalStrength === 'challenged' ? (zh ? '失令偏弱' : 'weak in season') : zh ? '中和' : 'balanced';
  const entry = term ? glossaryEntry(term.term) : null;
  const termKey = term ? `${term.term}@${term.where ?? ''}` : '';
  const termNote = record?.bazi?.termNotes?.[termKey];

  return (
    <AppShell wide>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-[#1f2a44]/60">
            <Link className="hover:underline" href="/explore">{zh ? '测算' : 'Readings'}</Link>
            <ChevronRight aria-hidden className="mx-1 inline size-3.5" />
            {zh ? '八字' : 'BaZi'}
          </p>
          <h1 className="font-serif text-4xl font-semibold text-[#1f2a44]">{zh ? `${profile.name}的八字` : `${profile.name}'s BaZi`}</h1>
          <p className="mt-1 text-sm text-[#1f2a44]/60">
            {profile.birthDate}
            {profile.birthTime ? ` ${profile.birthTime}` : zh ? ' 时辰未知' : ' time unknown'} · {profile.place.label}
            {chart?.solarAdjustmentMinutes ? ` · ${zh ? '真太阳时' : 'solar time'} ${chart.solarAdjustmentMinutes > 0 ? '+' : ''}${chart.solarAdjustmentMinutes}′` : ''}
          </p>
        </div>
        {profiles.length > 1 ? (
          <div className="no-scrollbar -mx-5 flex max-w-full gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0">
            {profiles.map((p) => (
              <button
                aria-pressed={p.id === profile.id}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm ${p.id === profile.id ? 'border-[#1f2a44] bg-[#1f2a44] text-[#f6f8f2]' : 'border-[#1f2a44]/20 text-[#1f2a44]/75'}`}
                key={p.id}
                onClick={() => {
                  setSelectedId(p.id);
                  setChart(null);
                }}
                type="button"
              >
                {p.name} · {relationLabel(p.relation, locale)}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {chartError ? <p className="mt-6 rounded-xl bg-[#c2402f]/10 p-4 text-[#8f2b1f]">{chartError}</p> : null}
      {!chart && !chartError ? <div className="mt-6 h-96 animate-pulse rounded-[1.5rem] bg-[#1f2a44]/8" /> : null}

      {chart && dm ? (
        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          {/* Left: the chart itself */}
          <section className="min-w-0 space-y-5">
            <BaziChartGrid chart={chart} locale={locale} onTerm={openTerm} />
            <p className="text-xs text-[#1f2a44]/50">{zh ? '点任何一个字或术语，查看它的意思和在你盘里的作用。' : 'Tap any character or term to see what it means and what it does in this chart.'}</p>

            <div className="sheet grid grid-cols-2 gap-x-4 gap-y-3 p-5 text-sm sm:grid-cols-4">
              <button className="text-left" onClick={() => openTerm('日主')} type="button">
                <span className="block text-xs text-[#1f2a44]/55">{zh ? '日主' : 'Day Master'}</span>
                <span className="font-han text-lg" style={{ color: ELEMENT_META[dm.element].color }}>{chart.dayMaster}</span> {dm[locale].title}
              </button>
              <div>
                <span className="block text-xs text-[#1f2a44]/55">{zh ? '强弱' : 'Strength'}</span>
                {strengthText}
              </div>
              <button className="text-left" onClick={() => openTerm('空亡')} type="button">
                <span className="block text-xs text-[#1f2a44]/55">{zh ? '空亡' : 'Void'}</span>
                <span className="font-han">{chart.voidBranches}</span>
              </button>
              <button className="text-left" onClick={() => openTerm('命宫')} type="button">
                <span className="block text-xs text-[#1f2a44]/55">{zh ? '命宫 / 胎元' : 'Life palace'}</span>
                <span className="font-han">{chart.mingGong} / {chart.taiYuan}</span>
              </button>
              <div className="col-span-2 sm:col-span-4">
                <ElementBar balance={chart.elementBalance as Record<'wood' | 'fire' | 'earth' | 'metal' | 'water', number>} locale={locale} />
              </div>
            </div>

            {/* Luck pillars */}
            <div>
              <div className="flex items-baseline justify-between">
                <h2 className="font-serif text-2xl font-semibold text-[#1f2a44]">
                  <button className="hover:underline" onClick={() => openTerm('大运')} type="button">{zh ? '大运' : 'Luck pillars'}</button>
                </h2>
                {chart.luck ? (
                  <p className="text-xs text-[#1f2a44]/55">
                    {zh
                      ? `${chart.luck.startDescription.years} 岁 ${chart.luck.startDescription.months} 个月起运`
                      : `Starts at ${chart.luck.startDescription.years}y ${chart.luck.startDescription.months}m`}
                  </p>
                ) : null}
              </div>
              {chart.luck ? (
                <ul className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0">
                  {chart.luck.pillars.map((l) => (
                    <li className="shrink-0" key={l.ganZhi + l.startAge}>
                      <button
                        className={`w-[4.6rem] rounded-2xl border p-2 text-center ${l.current ? 'border-[#c2402f] bg-[#c2402f]/8' : 'border-[#1f2a44]/12 bg-[#f6f8f2]'}`}
                        onClick={() =>
                          openThread(
                            { kind: 'section', key: `luck-${l.ganZhi}`, label: zh ? `${l.ganZhi} 大运（${l.startAge}–${l.startAge + 9} 岁）` : `${l.ganZhi} luck pillar (age ${l.startAge}–${l.startAge + 9})` },
                            { auto: zh ? `${l.ganZhi}这步大运（${l.startYear}–${l.endYear}）对我意味着什么？` : `What does the ${l.ganZhi} luck pillar (${l.startYear}–${l.endYear}) mean for me?` },
                          )
                        }
                        type="button"
                      >
                        <span className="block text-[11px] text-[#1f2a44]/55">{l.startAge}{zh ? '岁' : '+'}</span>
                        <span className="font-han block text-xl leading-6 font-bold">
                          <span style={{ color: ELEMENT_META[ELEMENT_OF[l.ganZhi[0]]].color }}>{l.ganZhi[0]}</span>
                          <span style={{ color: ELEMENT_META[ELEMENT_OF[l.ganZhi[1]]].color }}>{l.ganZhi[1]}</span>
                        </span>
                        <span className="font-han block text-[11px] text-[#1f2a44]/65">{l.stemGod}</span>
                        <span className="block text-[10px] text-[#1f2a44]/45">{l.startYear}</span>
                        {l.current ? <span className="mt-0.5 block text-[10px] font-semibold text-[#c2402f]">{zh ? '当前' : 'now'}</span> : null}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="mt-3 rounded-2xl border border-dashed border-[#1f2a44]/25 p-4 text-sm text-[#1f2a44]/75">
                  {zh ? '大运的顺逆按传统需要性别。选择后即可显示：' : 'Traditional luck pillars run forward or backward by gender. Choose one to show them:'}
                  <div className="mt-3 flex gap-2">
                    {(['female', 'male'] as const).map((g) => (
                      <button className="btn btn-ghost min-h-9 px-4 text-sm" key={g} onClick={() => save({ ...profile, gender: g })} type="button">
                        {g === 'female' ? (zh ? '女' : 'Female') : zh ? '男' : 'Male'}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Coming years */}
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#1f2a44]">
                <button className="hover:underline" onClick={() => openTerm('流年')} type="button">{zh ? '流年' : 'Coming years'}</button>
              </h2>
              <ul className="mt-3 divide-y divide-[#1f2a44]/10 rounded-2xl border border-[#1f2a44]/12 bg-[#f6f8f2]">
                {chart.years.map((y) => (
                  <li key={y.year}>
                    <button
                      className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-[#1f2a44]/[0.03]"
                      onClick={() =>
                        openThread(
                          { kind: 'section', key: `year-${y.year}`, label: zh ? `${y.year} ${y.ganZhi} 流年` : `${y.year} (${y.ganZhi})` },
                          { auto: zh ? `${y.year} ${y.ganZhi}年对我来说重点是什么？` : `What is the main theme of ${y.year} (${y.ganZhi}) for me?` },
                        )
                      }
                      type="button"
                    >
                      <span className="w-12 text-sm text-[#1f2a44]/60">{y.year}</span>
                      <span className="font-han w-10 text-lg font-bold">
                        <span style={{ color: ELEMENT_META[ELEMENT_OF[y.ganZhi[0]]].color }}>{y.ganZhi[0]}</span>
                        <span style={{ color: ELEMENT_META[ELEMENT_OF[y.ganZhi[1]]].color }}>{y.ganZhi[1]}</span>
                      </span>
                      <span className="font-han flex-1 text-sm text-[#1f2a44]/75">{y.stemGod} · {y.branchGod}</span>
                      <span className="text-xs text-[#1f2a44]/45">{zh ? `${y.age} 岁` : `age ${y.age}`}</span>
                      <MessageCircle aria-hidden className="size-4 text-[#1f2a44]/35" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Right: AI reading, past check, threads */}
          <section className="min-w-0 space-y-8">
            <div className="rounded-[1.75rem] bg-[#1f2a44] p-6 text-[#f6f8f2]">
              <div className="flex items-center gap-2 text-sm text-[#e7c98d]">
                <Sparkles aria-hidden className="size-4" />
                {zh ? 'AI 八字解读' : 'AI reading'}
              </div>
              {reading ? (
                <>
                  <h2 className="mt-2 font-serif text-2xl leading-snug font-semibold">{reading.headline}</h2>
                  <p className="mt-3 leading-7 text-white/80">{reading.overview}</p>
                </>
              ) : (
                <>
                  <h2 className="mt-2 font-serif text-2xl font-semibold">{zh ? '让 AI 按盘面逐条推理' : 'A reading that shows its working'}</h2>
                  <p className="mt-2 leading-7 text-white/75">
                    {zh ? '格局、性格、事业、财运、感情、大运，每个结论都附上「依据 → 规则 → 对你的意思」。约 30 秒。' : 'Pattern, character, work, money, love and timing. Every conclusion comes with its chart fact, the traditional rule, and what it means for you. About 30 seconds.'}
                  </p>
                  <button className="btn btn-seal mt-5" disabled={busy !== ''} onClick={generateReading} type="button">
                    {busy === 'reading' ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : null}
                    {busy === 'reading' ? (zh ? '正在推理…' : 'Working…') : zh ? '生成八字解读' : 'Write my reading'}
                  </button>
                </>
              )}
            </div>
            {error ? <p className="rounded-xl bg-[#c2402f]/10 px-4 py-3 text-sm text-[#8f2b1f]" role="alert">{error}</p> : null}

            {reading ? (
              <div className="space-y-3">
                {reading.sections.map((section: ReadingSection, index) => (
                  <details className="group sheet overflow-hidden" key={section.id} open={index === 0}>
                    <summary className="flex cursor-pointer list-none items-center gap-3 p-5">
                      <span className="font-han grid size-10 shrink-0 place-items-center rounded-xl bg-[#1f2a44] text-lg text-[#f6f8f2]">{SECTION_ICONS[section.id] ?? '·'}</span>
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
                          openThread(
                            { kind: 'step', key: `${section.id}-${step.basis.slice(0, 24)}`, label: `${section.title}: ${step.basis.slice(0, 40)}` },
                            { context: `${section.conclusion}\n${step.basis} | ${step.rule} | ${step.meaning}` },
                          )
                        }
                        onTerm={openTerm}
                        steps={section.reasoning}
                      />
                      {section.action ? (
                        <p className="border-l-2 border-[#3f6b4b] pl-4 text-[#1f2a44]/85">
                          <span className="font-semibold text-[#3f6b4b]">{zh ? '建议：' : 'Try: '}</span>
                          {section.action}
                        </p>
                      ) : null}
                      <button
                        className="btn btn-ghost min-h-10 text-sm"
                        onClick={() => openThread({ kind: 'section', key: section.id, label: section.title }, { context: `${section.conclusion}\n${section.reasoning.map((s) => `${s.basis} → ${s.meaning}`).join('\n')}` })}
                        type="button"
                      >
                        <MessageCircle aria-hidden className="size-4" />
                        {zh ? `追问「${section.title}」` : `Ask about ${section.title.toLowerCase()}`}
                      </button>
                    </div>
                  </details>
                ))}
                <p className="text-xs leading-5 text-[#1f2a44]/50">{reading.limits}</p>
                <button className="text-sm text-[#1f2a44]/60 underline-offset-4 hover:underline" disabled={busy !== ''} onClick={generateReading} type="button">
                  {busy === 'reading' ? (zh ? '重新生成中…' : 'Rewriting…') : zh ? '重新生成解读' : 'Rewrite the reading'}
                </button>
              </div>
            ) : null}

            {/* Look back */}
            <div className="sheet p-5">
              <h2 className="font-serif text-2xl font-semibold text-[#1f2a44]">{zh ? '先核对过去' : 'Check the past first'}</h2>
              <p className="mt-1 text-sm leading-6 text-[#1f2a44]/70">
                {zh ? '从你的命盘挑出几个过去的年份，每个写一件可以核对的事。你的打分会被记住，之后的解读和追问会参考它。' : 'A few past years from your chart, each with one checkable event. Your ratings are remembered and shape later answers.'}
              </p>
              {past?.length ? (
                <ol className="mt-4 space-y-4">
                  {past.map((w, index) => (
                    <li className="rounded-2xl border border-[#1f2a44]/10 bg-white/50 p-4" key={w.period + index}>
                      <p className="font-semibold text-[#1f2a44]">{w.period}</p>
                      <p className="mt-1 leading-7 text-[#1f2a44]/85">{w.checkableEvent || w.headline}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {(
                          [
                            ['Match', zh ? '对上了' : 'Matched'],
                            ['Partial', zh ? '部分' : 'Partly'],
                            ['Miss', zh ? '没对上' : 'Missed'],
                            ['CannotJudge', zh ? '无法判断' : 'Can’t say'],
                          ] as const
                        ).map(([value, label]) => (
                          <button
                            aria-pressed={w.rating === value}
                            className={`rounded-full border px-3 py-1.5 text-sm ${w.rating === value ? 'border-[#3f6b4b] bg-[#3f6b4b] text-white' : 'border-[#1f2a44]/20 text-[#1f2a44]/70'}`}
                            key={value}
                            onClick={() => rate(index, value)}
                            type="button"
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                      {w.basis ? <p className="font-han mt-2 text-xs text-[#1f2a44]/45">{w.basis}</p> : null}
                    </li>
                  ))}
                </ol>
              ) : (
                <button className="btn btn-ink mt-4" disabled={busy !== ''} onClick={generatePast} type="button">
                  {busy === 'past' ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : null}
                  {busy === 'past' ? (zh ? '正在回看…' : 'Looking back…') : zh ? '生成回看' : 'Look back at my past'}
                </button>
              )}
            </div>

            {/* Threads */}
            {record?.threads.length ? (
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#1f2a44]">{zh ? '我的追问' : 'My follow-ups'}</h2>
                <ul className="mt-3 space-y-2">
                  {record.threads
                    .filter((t) => t.messages.length)
                    .sort((a, b) => b.updatedAt - a.updatedAt)
                    .map((t) => (
                      <li key={t.id}>
                        <button className="sheet flex w-full items-center gap-3 p-4 text-left" onClick={() => setThread({ id: t.id, recordId: record.id, title: t.anchor.label })} type="button">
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
            ) : null}
          </section>
        </div>
      ) : null}

      {/* Term card */}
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
            ) : (
              <p className="text-[#1f2a44]/70">{zh ? '这个术语的释义还在整理中。' : 'This term’s explanation is coming soon.'}</p>
            )}
            {term.where ? <p className="text-sm text-[#1f2a44]/55">{zh ? `在你盘里的位置：${term.where}` : `Where it sits in this chart: ${term.where}`}</p> : null}
            <TermPersonal key={termKey} locale={locale} note={termNote} profile={profile} termKey={termKey} term={term} />
            <button
              className="btn btn-ghost w-full"
              onClick={() => {
                const t = term;
                setTerm(null);
                openThread({ kind: 'term', key: termKey, label: zh ? `${t.term}${t.where ? `（${t.where}）` : ''}` : `${t.term}${t.where ? ` (${t.where})` : ''}` }, { context: termNote });
              }}
              type="button"
            >
              <MessageCircle aria-hidden className="size-4" />
              {zh ? '就这个继续追问' : 'Ask a follow-up about this'}
            </button>
          </div>
        ) : null}
      </Sheet>

      {/* Thread */}
      <Sheet
        label={thread?.title ?? ''}
        onClose={() => setThread(null)}
        open={Boolean(thread)}
        title={
          <div>
            <p className="text-xs text-[#1f2a44]/55">{zh ? '追问' : 'Follow-up'}</p>
            <p className="truncate font-semibold text-[#1f2a44]">{thread?.title}</p>
          </div>
        }
      >
        {thread ? (
          <ThreadView anchorContext={thread.context} autoQuestion={thread.auto} locale={locale} onTerm={(t) => setTerm({ term: t })} profiles={[profile]} recordId={thread.recordId} threadId={thread.id} />
        ) : null}
      </Sheet>
    </AppShell>
  );
}

function TermPersonal({ term, termKey, note, profile, locale }: { term: { term: string; where?: string }; termKey: string; note?: string; profile: Profile; locale: 'en' | 'zh' }) {
  const zh = locale === 'zh';
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function explain() {
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/bazi/term', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile, term: term.term, where: term.where, locale }),
      });
      const body = (await response.json()) as { note?: string; error?: string };
      if (response.status === 429) throw new Error(zh ? '今天的免费次数已用完，明天恢复。' : 'Today’s free follow-ups are used up. They reset tomorrow.');
      if (!body.note) throw new Error(zh ? '暂时无法解读，请重试。' : 'Could not explain this right now.');
      const rec = baziRecordFor(profile, locale);
      const latest = recordsCollection.read().find((r) => r.id === rec.id) ?? rec;
      recordsCollection.upsert({ ...latest, bazi: { ...latest.bazi, termNotes: { ...latest.bazi?.termNotes, [termKey]: body.note } } });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '');
    } finally {
      setBusy(false);
    }
  }
  if (note) {
    return (
      <div className="rounded-2xl border border-[#c2402f]/25 bg-[#c2402f]/5 p-4">
        <p className="text-sm font-semibold text-[#8f2b1f]">{zh ? '在你的盘里' : 'In this chart'}</p>
        <p className="mt-1 leading-7 text-[#1f2a44]/85">{note}</p>
      </div>
    );
  }
  return (
    <div>
      <button className="btn btn-seal w-full" disabled={busy} onClick={explain} type="button">
        {busy ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : <Sparkles aria-hidden className="size-4" />}
        {zh ? `看看「${term.term}」在我盘里的意思` : `What does ${term.term} mean in my chart?`}
      </button>
      {error ? <p className="mt-2 text-sm text-[#8f2b1f]">{error}</p> : null}
      <p className="mt-1.5 text-center text-xs text-[#1f2a44]/45">{zh ? '消耗 1 次免费追问，结果会保存' : 'Uses 1 free follow-up; the answer is saved'}</p>
    </div>
  );
}

