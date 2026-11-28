'use client';

import { MessageCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { AppShell } from '@/components/app-shell';
import {
  createRecord,
  fetchModuleChart,
  fetchModuleReading,
  findRecord,
  GenderPrompt,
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
import { Sheet } from '@/components/sheet';
import { chartKey } from '@/lib/client/charts';
import { glossaryEntry } from '@/lib/content/glossary';
import { useLocale, useProfiles, useRecords } from '@/lib/client/store';
import type { Profile } from '@/lib/profile';
import type { MingRecord } from '@/lib/records';
import type { ZiweiFullChart, ZiweiPalace, ZiweiStar } from '@/lib/ziwei/full';

const SCOPE = ['ziwei' as const, 'palace' as const, 'concept' as const];
const POSITION: Record<string, string> = {
  巳: 'row-start-1 col-start-1', 午: 'row-start-1 col-start-2', 未: 'row-start-1 col-start-3', 申: 'row-start-1 col-start-4',
  辰: 'row-start-2 col-start-1', 酉: 'row-start-2 col-start-4',
  卯: 'row-start-3 col-start-1', 戌: 'row-start-3 col-start-4',
  寅: 'row-start-4 col-start-1', 丑: 'row-start-4 col-start-2', 子: 'row-start-4 col-start-3', 亥: 'row-start-4 col-start-4',
};
const MUTAGEN_STYLE: Record<string, string> = {
  化禄: 'bg-[#3f6b4b] text-white',
  化权: 'bg-[#5b4a8a] text-white',
  化科: 'bg-[#2f4f6b] text-white',
  化忌: 'bg-[#c2402f] text-white',
};
const PALACE_EN: Record<string, string> = {
  命宫: 'Life', 兄弟: 'Siblings', 夫妻: 'Spouse', 子女: 'Children', 财帛: 'Wealth', 疾厄: 'Health',
  迁移: 'Travel', 交友: 'Friends', 官禄: 'Career', 田宅: 'Property', 福德: 'Fortune', 父母: 'Parents',
};

const chartCache = new Map<string, ZiweiFullChart>();

function ziweiRecord(profile: Profile, locale: 'en' | 'zh') {
  return (
    findRecord((r) => r.module === 'ziwei' && r.profileId === profile.id) ??
    createRecord({ module: 'ziwei', profileId: profile.id, title: locale === 'zh' ? `${profile.name}的紫微命盘` : `${profile.name}'s Zi Wei chart`, locale })
  );
}

function palaceKey(name: string) {
  return name;
}

export default function ZiweiPage() {
  const [locale] = useLocale();
  const zh = locale === 'zh';
  const { profiles, self } = useProfiles();
  const records = useRecords();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const profile = profiles.find((p) => p.id === selectedId) ?? self ?? profiles[0] ?? null;
  const [chart, setChart] = useState<ZiweiFullChart | null>(null);
  const [chartError, setChartError] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [palace, setPalace] = useState<ZiweiPalace | null>(null);
  const sheets = useModuleSheets();

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get('p');
    if (fromUrl) queueMicrotask(() => setSelectedId(fromUrl));
  }, []);
  const hasGender = profile?.gender === 'male' || profile?.gender === 'female';

  useEffect(() => {
    if (!profile || !hasGender) return;
    const key = chartKey(profile);
    const hit = chartCache.get(key);
    if (hit) {
      queueMicrotask(() => setChart(hit));
      return;
    }
    let cancelled = false;
    fetchModuleChart<ZiweiFullChart>('ziwei', { profiles: [profile] })
      .then((c) => {
        chartCache.set(key, c);
        if (!cancelled) {
          setChart(c);
          setChartError('');
        }
      })
      .catch(() => !cancelled && setChartError(zh ? '排盘失败，请检查出生资料。' : 'Could not calculate this chart.'));
    return () => {
      cancelled = true;
    };
  }, [profile, hasGender, zh]);

  const record = useMemo<MingRecord | null>(() => (profile ? records.find((r) => r.module === 'ziwei' && r.profileId === profile.id) ?? null : null), [records, profile]);

  if (!profile) {
    return (
      <AppShell>
        <NeedProfile intro={zh ? '紫微斗数用出生日期和时辰排出十二宫。时辰越准，宫位越可靠。' : 'Zi Wei Dou Shu maps your birth date and hour onto twelve palaces. The more exact the hour, the more reliable the chart.'} locale={locale} title={zh ? '紫微斗数' : 'Zi Wei Dou Shu'} />
      </AppShell>
    );
  }

  function ask(anchor: Parameters<typeof sheets.openThread>[1], context?: string, auto?: string) {
    if (!profile) return;
    sheets.openThread(ziweiRecord(profile, locale).id, anchor, { context, auto });
  }

  async function generate() {
    if (!profile) return;
    setBusy(true);
    setError('');
    try {
      const reading = await fetchModuleReading('ziwei', { profiles: [profile], locale });
      const rec = ziweiRecord(profile, locale);
      const life = chart?.palaces.find((p) => p.isLife);
      patchRecord(rec.id, { reading, memo: life ? `命宫 ${life.major.map((s) => s.name).join('') || '无主星'} · ${chart?.fiveElementsClass}` : '' });
    } catch {
      setError(zh ? '解读生成失败，请重试。' : 'The reading failed. Try again.');
    } finally {
      setBusy(false);
    }
  }

  const starButton = (s: ZiweiStar, size: 'major' | 'minor') => (
    <button
      className={`font-han inline-flex items-center gap-1 rounded-md px-1 ${size === 'major' ? 'text-base font-bold text-[#5b2a6e]' : 'text-sm text-[#1f2a44]/80'} hover:bg-[#5b4a8a]/10`}
      key={s.name}
      onClick={() => sheets.setTerm({ term: s.name })}
      type="button"
    >
      {s.name}
      {s.brightness ? <span className="text-[11px] font-normal text-[#1f2a44]/50">{s.brightness}</span> : null}
      {s.mutagen ? <span className={`rounded px-1 text-[10px] font-normal ${MUTAGEN_STYLE[s.mutagen]}`}>{s.mutagen.slice(1)}</span> : null}
    </button>
  );

  return (
    <AppShell wide>
      <ScopedArea scope={SCOPE}>
        <ModuleHeader
          crumb={zh ? '紫微斗数' : 'Zi Wei'}
          locale={locale}
          subtitle={
            <>
              {profile.birthDate}
              {profile.birthTime ? ` ${profile.birthTime}` : zh ? ' 时辰未知' : ' time unknown'} · {profile.place.label}
              {chart?.solarAdjustmentMinutes ? ` · ${zh ? '真太阳时' : 'solar time'} ${chart.solarAdjustmentMinutes > 0 ? '+' : ''}${chart.solarAdjustmentMinutes}′` : ''}
            </>
          }
          title={zh ? `${profile.name}的紫微命盘` : `${profile.name}'s Zi Wei chart`}
        >
          <ProfileSwitcher locale={locale} onSelect={(id) => (setSelectedId(id), setChart(null))} profiles={profiles} selectedId={profile.id} />
        </ModuleHeader>

        {!hasGender ? (
          <GenderPrompt locale={locale} profile={profile} reason={zh ? '紫微斗数的大限顺逆按传统需要性别。选择后即可排盘：' : 'Zi Wei decades run forward or backward by gender in the traditional method. Choose one to draw the chart:'} />
        ) : null}
        {chartError ? <p className="mt-6 rounded-xl bg-[#c2402f]/10 p-4 text-[#8f2b1f]">{chartError}</p> : null}
        {hasGender && !chart && !chartError ? <div className="mt-6 aspect-square max-w-xl animate-pulse rounded-[1.5rem] bg-[#1f2a44]/8" /> : null}

        {chart ? (
          <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
            <section className="min-w-0 space-y-5">
              {!chart.timeKnown ? (
                <p className="rounded-2xl border border-[#b08d4a]/40 bg-[#b08d4a]/10 p-4 text-sm text-[#1f2a44]/80">
                  {zh ? '没有出生时辰，暂按午时排盘。命宫和各宫位可能不准，解读会更保守。' : 'No birth hour, so the chart uses noon. Palace positions may be wrong and the reading stays general.'}
                </p>
              ) : null}
              <div className="grid grid-cols-4 grid-rows-[repeat(4,minmax(7.4rem,auto))] gap-1 rounded-[1.25rem] border border-[#1f2a44]/15 bg-[#1f2a44]/10 p-1 sm:gap-1.5 sm:p-1.5">
                {chart.palaces.map((p) => (
                  <button
                    className={`relative flex min-w-0 flex-col overflow-hidden rounded-xl p-1.5 text-left sm:p-2 ${POSITION[p.branch]} ${p.isLife ? 'bg-[#fbeee9] ring-2 ring-[#c2402f]' : p.currentDecadal ? 'bg-[#f7f0df]' : 'bg-[#f6f8f2]'}`}
                    key={p.branch}
                    onClick={() => setPalace(p)}
                    type="button"
                  >
                    <span className="flex flex-col gap-0.5">
                      {p.major.length ? (
                        p.major.map((s) => (
                          <span className="font-han flex flex-wrap items-center gap-x-0.5 text-[13px] leading-4 font-bold text-[#5b2a6e] sm:text-[15px]" key={s.name}>
                            {s.name}
                            <span className="text-[9px] font-normal text-[#1f2a44]/45">{s.brightness}</span>
                            {s.mutagen ? <span className={`rounded px-0.5 text-[9px] font-normal ${MUTAGEN_STYLE[s.mutagen]}`}>{s.mutagen.slice(1)}</span> : null}
                          </span>
                        ))
                      ) : (
                        <span className="text-[11px] text-[#1f2a44]/40">{zh ? '无主星' : 'empty'}</span>
                      )}
                    </span>
                    <span className="font-han mt-1 line-clamp-2 text-[10px] leading-3.5 text-[#1f2a44]/65 sm:text-[11px]">
                      {p.minor.map((s) => `${s.name}${s.mutagen ? s.mutagen.slice(1) : ''}`).join(' ')}
                    </span>
                    <span className="mt-auto flex items-end justify-between gap-1 pt-1">
                      <span className="text-[9px] text-[#1f2a44]/45 sm:text-[10px]">{p.decadal[0]}–{p.decadal[1]}</span>
                      <span className="text-right">
                        <span className="font-han block text-[12px] leading-4 font-bold text-[#1f2a44] sm:text-sm">
                          {p.name}
                          {p.isBody ? <span className="ml-0.5 rounded bg-[#b08d4a] px-0.5 text-[9px] font-normal text-white">身</span> : null}
                        </span>
                        <span className="font-han text-[10px] text-[#1f2a44]/50">{p.stem}{p.branch}</span>
                      </span>
                    </span>
                    {p.currentDecadal || p.currentYear ? (
                      <span className="absolute top-1 right-1 flex gap-0.5">
                        {p.currentDecadal ? <span className="rounded bg-[#b08d4a] px-1 text-[9px] text-white">{zh ? '限' : 'D'}</span> : null}
                        {p.currentYear ? <span className="rounded bg-[#1f2a44] px-1 text-[9px] text-white">{zh ? '年' : 'Y'}</span> : null}
                      </span>
                    ) : null}
                  </button>
                ))}
                <div className="col-span-2 col-start-2 row-span-2 row-start-2 flex flex-col justify-center gap-1.5 rounded-xl bg-[#1f2a44] p-3 text-[#f6f8f2] sm:p-4">
                  <p className="font-han text-lg font-bold sm:text-2xl">{zh ? '紫微斗数' : 'Zi Wei Dou Shu'}</p>
                  <p className="font-han text-[11px] text-white/70 sm:text-sm">{chart.chineseDate}</p>
                  <p className="font-han text-[11px] text-white/70 sm:text-sm">{chart.lunarDate}</p>
                  <div className="font-han mt-1 grid grid-cols-2 gap-1 text-[11px] sm:text-sm">
                    <button className="text-left underline decoration-white/30 underline-offset-4" onClick={() => sheets.setTerm({ term: '五行局' })} type="button">{chart.fiveElementsClass}</button>
                    <span>{chart.gender === 'male' ? (zh ? '男命' : 'Male') : zh ? '女命' : 'Female'}</span>
                    <button className="text-left underline decoration-white/30 underline-offset-4" onClick={() => sheets.setTerm({ term: '命主' })} type="button">{zh ? '命主' : 'Life'} {chart.soulStar}</button>
                    <button className="text-left underline decoration-white/30 underline-offset-4" onClick={() => sheets.setTerm({ term: '身主' })} type="button">{zh ? '身主' : 'Body'} {chart.bodyStar}</button>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {chart.birthMutagens.map((m) => (
                      <button className={`font-han rounded px-1.5 py-0.5 text-[10px] sm:text-xs ${MUTAGEN_STYLE[m.kind]}`} key={m.kind} onClick={() => sheets.setTerm({ term: m.kind })} type="button">
                        {m.star}{m.kind}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <p className="text-xs text-[#1f2a44]/50">
                {zh ? '点任意宫位查看星曜与解释。红框是命宫，「身」是身宫，「限」是当前大限，「年」是今年流年宫位。' : 'Tap any palace for its stars. Red outline: Life Palace; 身: Body Palace; D: current decade; Y: this year.'}
              </p>

              {/* Decade & year */}
              <div className="grid gap-3 sm:grid-cols-2">
                {chart.decadal ? (
                  <button
                    className="sheet p-4 text-left"
                    onClick={() =>
                      ask(
                        { kind: 'section', key: 'decade', label: zh ? `当前大限：${chart.decadal!.palace}（${chart.decadal!.range[0]}–${chart.decadal!.range[1]}岁）` : `Current decade: ${chart.decadal!.palace}` },
                        chart.decadal!.mutagens.map((m) => `${m.star}${m.kind}→${m.palace}`).join(' '),
                        zh ? '我现在这个大限的重点是什么？' : 'What is the focus of my current decade?',
                      )
                    }
                    type="button"
                  >
                    <p className="text-xs text-[#1f2a44]/55">{zh ? '当前大限' : 'Current decade'}</p>
                    <p className="font-han mt-1 text-lg font-semibold text-[#1f2a44]">
                      {chart.decadal.palace} · {chart.decadal.ganZhi} · {chart.decadal.range[0]}–{chart.decadal.range[1]}{zh ? '岁' : ''}
                    </p>
                    <p className="font-han mt-1 text-sm text-[#1f2a44]/70">{chart.decadal.mutagens.map((m) => `${m.star}${m.kind.slice(1)}→${m.palace}`).join('　')}</p>
                  </button>
                ) : null}
                <button
                  className="sheet p-4 text-left"
                  onClick={() =>
                    ask(
                      { kind: 'section', key: `year-${chart.yearly.year}`, label: zh ? `${chart.yearly.year} 流年（${chart.yearly.ganZhi}）` : `${chart.yearly.year} (${chart.yearly.ganZhi})` },
                      chart.yearly.mutagens.map((m) => `${m.star}${m.kind}→${m.palace}`).join(' '),
                      zh ? `${chart.yearly.year}年流年对我有什么影响？` : `How does ${chart.yearly.year} affect me in this chart?`,
                    )
                  }
                  type="button"
                >
                  <p className="text-xs text-[#1f2a44]/55">{zh ? '今年流年' : 'This year'}</p>
                  <p className="font-han mt-1 text-lg font-semibold text-[#1f2a44]">{chart.yearly.year} · {chart.yearly.ganZhi} · {chart.yearly.palace}</p>
                  <p className="font-han mt-1 text-sm text-[#1f2a44]/70">{chart.yearly.mutagens.map((m) => `${m.star}${m.kind.slice(1)}→${m.palace}`).join('　')}</p>
                </button>
              </div>
            </section>

            <section className="min-w-0 space-y-8">
              <ReadingBlock
                busy={busy}
                cta={zh ? '生成紫微解读' : 'Write my Zi Wei reading'}
                error={error}
                icons={{ pattern: '命', character: '性', career: '官', wealth: '财', love: '夫', decade: '限', crosscheck: '参' }}
                intro={zh ? '命宫格局、事业、财帛、夫妻、当前大限，并和你的八字互相印证。每条结论写出依据。' : 'Life Palace, career, wealth, partnership and your current decade, cross-checked against your BaZi. Every point shows its basis.'}
                introTitle={zh ? '十二宫逐一推理' : 'Twelve palaces, reasoned through'}
                label={zh ? 'AI 紫微解读' : 'AI Zi Wei reading'}
                locale={locale}
                onAsk={(anchor, context) => ask(anchor, context)}
                onGenerate={generate}
                onTerm={(t) => sheets.setTerm({ term: t })}
                reading={record?.reading}
              />
              <ThreadList locale={locale} onOpen={(t) => record && sheets.setThread({ id: t.id, recordId: record.id, title: t.anchor.label })} record={record} />
            </section>
          </div>
        ) : null}

        {/* Palace detail */}
        <ModuleSheets
          locale={locale}
          onAskTerm={(t) => ask({ kind: 'term', key: t, label: zh ? `${t}在我盘里` : `${t} in my chart` }, undefined, zh ? `「${t}」在我的紫微盘里是什么意思？` : `What does ${t} mean in my Zi Wei chart?`)}
          profiles={[profile]}
          scope={SCOPE}
          sheets={sheets}
        />
        {palace ? (
          <PalaceSheet
            locale={locale}
            onAsk={() => {
              const p = palace;
              setPalace(null);
              ask(
                { kind: 'section', key: `palace-${p.name}`, label: zh ? `${p.name}${p.name === '命宫' ? '' : '宫'}` : `${PALACE_EN[p.name] ?? p.name} palace` },
                `${p.stem}${p.branch} ${[...p.major, ...p.minor].map((s) => `${s.name}${s.brightness}${s.mutagen}`).join(' ')}`,
                zh ? `帮我解读${p.name}${p.name === '命宫' ? '' : '宫'}。` : `Read my ${PALACE_EN[p.name] ?? p.name} palace for me.`,
              );
            }}
            onClose={() => setPalace(null)}
            onTerm={(t) => {
              setPalace(null);
              sheets.setTerm({ term: t });
            }}
            palace={palace}
            starButton={starButton}
          />
        ) : null}
      </ScopedArea>
    </AppShell>
  );
}

function PalaceSheet({
  palace,
  locale,
  onClose,
  onAsk,
  onTerm,
  starButton,
}: {
  palace: ZiweiPalace;
  locale: 'en' | 'zh';
  onClose: () => void;
  onAsk: () => void;
  onTerm: (term: string) => void;
  starButton: (s: ZiweiStar, size: 'major' | 'minor') => React.ReactNode;
}) {
  const zh = locale === 'zh';
  const entry = glossaryEntry(palaceKey(palace.name), SCOPE);
  return (
    <Sheet
      label={palace.name}
      onClose={onClose}
      open
      title={
        <div>
          <p className="font-han text-2xl font-bold text-[#1f2a44]">
            {palace.name}{palace.name === '命宫' ? '' : zh ? '宫' : ''} <span className="text-base font-normal text-[#1f2a44]/55">{palace.stem}{palace.branch}</span>
          </p>
          {!zh ? <p className="text-sm text-[#1f2a44]/60">{PALACE_EN[palace.name] ?? ''} palace</p> : null}
        </div>
      }
    >
      <div className="space-y-4">
        {entry ? <p className="leading-7 text-[#1f2a44]/80">{zh ? entry.zh.body : entry.en.body}</p> : null}
        <div className="flex flex-wrap gap-2 text-xs">
          {palace.isLife ? <span className="rounded-full bg-[#c2402f] px-2 py-0.5 text-white">{zh ? '命宫' : 'Life Palace'}</span> : null}
          {palace.isBody ? (
            <button className="rounded-full bg-[#b08d4a] px-2 py-0.5 text-white" onClick={() => onTerm('身宫')} type="button">{zh ? '身宫' : 'Body Palace'}</button>
          ) : null}
          <button className="rounded-full bg-[#1f2a44]/8 px-2 py-0.5 text-[#1f2a44]/70" onClick={() => onTerm('大限')} type="button">
            {zh ? `大限 ${palace.decadal[0]}–${palace.decadal[1]} 岁` : `Decade ages ${palace.decadal[0]}–${palace.decadal[1]}`}
          </button>
        </div>
        <div>
          <p className="text-sm font-semibold text-[#1f2a44]">{zh ? '主星' : 'Major stars'}</p>
          <div className="mt-1 flex flex-wrap gap-2">
            {palace.major.length ? palace.major.map((s) => starButton(s, 'major')) : (
              <button className="text-sm text-[#1f2a44]/60 underline decoration-dotted" onClick={() => onTerm('无主星')} type="button">{zh ? '无主星，借对宫' : 'Empty: borrows the opposite palace'}</button>
            )}
          </div>
        </div>
        {palace.minor.length ? (
          <div>
            <p className="text-sm font-semibold text-[#1f2a44]">{zh ? '辅星' : 'Supporting stars'}</p>
            <div className="mt-1 flex flex-wrap gap-2">{palace.minor.map((s) => starButton(s, 'minor'))}</div>
          </div>
        ) : null}
        {palace.adjective.length ? (
          <div>
            <p className="text-sm font-semibold text-[#1f2a44]">{zh ? '杂曜' : 'Minor stars'}</p>
            <p className="font-han mt-1 text-sm leading-6 text-[#1f2a44]/65">{palace.adjective.join('　')}</p>
          </div>
        ) : null}
        <button className="btn btn-seal w-full" onClick={onAsk} type="button">
          <MessageCircle aria-hidden className="size-4" />
          {zh ? `让 AI 解读这一宫` : 'Ask AI to read this palace'}
        </button>
        <p className="text-center text-xs text-[#1f2a44]/45">{zh ? '消耗 1 次免费追问' : 'Uses 1 free follow-up'}</p>
      </div>
    </Sheet>
  );
}
