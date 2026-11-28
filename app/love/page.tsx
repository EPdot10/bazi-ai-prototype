'use client';

import { Heart, Plus, Send } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { AppShell } from '@/components/app-shell';
import Link from '@/components/link';
import {
  createRecord,
  fetchModuleChart,
  fetchModuleReading,
  findRecord,
  ModuleHeader,
  ModuleSheets,
  NeedProfile,
  patchRecord,
  ReadingBlock,
  ScopedArea,
  ThreadList,
  useModuleSheets,
} from '@/components/module-kit';
import { ProfileForm, relationLabel } from '@/components/profile-form';
import { useLocale, useProfiles, useRecords } from '@/lib/client/store';
import type { MatchFactor } from '@/lib/match';
import type { Profile } from '@/lib/profile';
import type { MingRecord } from '@/lib/records';
import type { loveChart } from '@/lib/server/modules';
import { animalOf, RELATION_META } from '@/lib/zodiac';

type LoveChart = ReturnType<typeof loveChart>;
const SCOPE = ['star' as const, 'god' as const, 'zodiac' as const, 'palace' as const, 'concept' as const];
const KINDS = [
  { value: 'romantic', zh: '恋人', en: 'Partner' },
  { value: 'dating', zh: '暧昧中', en: 'Dating' },
  { value: 'married', zh: '已婚', en: 'Married' },
  { value: 'ex', zh: '前任', en: 'Ex' },
];
const TONE: Record<MatchFactor['tone'], string> = { harmony: '#3f6b4b', tension: '#c2402f', neutral: '#b08d4a' };

const chartCache = new Map<string, LoveChart>();

function sameIds(a: string[] | undefined, b: string[]) {
  return Boolean(a && a.length === b.length && [...a].sort().join() === [...b].sort().join());
}

function loveRecord(ids: string[], title: string, locale: 'en' | 'zh', relationship: string) {
  return (
    findRecord((r) => r.module === 'love' && sameIds(r.profileIds, ids)) ??
    createRecord({ module: 'love', profileId: ids.length === 1 ? ids[0] : undefined, profileIds: ids, title, locale, input: { relationship } })
  );
}

export default function LovePage() {
  const [locale] = useLocale();
  const zh = locale === 'zh';
  const { profiles, self, save } = useProfiles();
  const records = useRecords();
  const me = self ?? profiles[0] ?? null;
  const [partnerId, setPartnerId] = useState<string>('');
  const [adding, setAdding] = useState(false);
  const [kind, setKind] = useState('romantic');
  const [chart, setChart] = useState<LoveChart | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const sheets = useModuleSheets();

  const candidates = profiles.filter((p) => p.id !== me?.id);
  const partner = candidates.find((p) => p.id === partnerId) ?? null;
  const people = useMemo(() => (me ? (partner ? [me, partner] : [me]) : []), [me, partner]);
  const ids = people.map((p) => p.id);

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get('with');
    if (fromUrl) queueMicrotask(() => setPartnerId(fromUrl));
  }, []);

  useEffect(() => {
    if (!people.length) return;
    const key = people.map((p) => `${p.id}:${p.updatedAt}`).join('|');
    const hit = chartCache.get(key);
    if (hit) {
      queueMicrotask(() => setChart(hit));
      return;
    }
    let cancelled = false;
    queueMicrotask(() => setChart(null));
    fetchModuleChart<LoveChart>('love', { profiles: people })
      .then((c) => {
        chartCache.set(key, c);
        if (!cancelled) setChart(c);
      })
      .catch(() => !cancelled && setError(zh ? '排盘失败。' : 'Could not calculate.'));
    return () => {
      cancelled = true;
    };
  }, [people, zh]);

  const record = useMemo<MingRecord | null>(() => records.find((r) => r.module === 'love' && sameIds(r.profileIds, ids)) ?? null, [records, ids]);

  if (!me) {
    return (
      <AppShell>
        <NeedProfile intro={zh ? '先填你自己的生日。之后可以单看自己的感情模式，也可以和对方合盘。' : 'Start with your own birthday. Then read your own love pattern, or compare with a partner.'} locale={locale} title={zh ? '恋爱关系' : 'Love'} />
      </AppShell>
    );
  }

  const title = partner ? (zh ? `${me.name} × ${partner.name}` : `${me.name} × ${partner.name}`) : zh ? `${me.name}的感情模式` : `${me.name}'s love pattern`;

  function ask(anchor: Parameters<typeof sheets.openThread>[1], context?: string, auto?: string) {
    const rec = loveRecord(ids, title, locale, kind);
    sheets.openThread(rec.id, anchor, { context, auto });
  }

  async function generate() {
    setBusy(true);
    setError('');
    try {
      const reading = await fetchModuleReading('love', { profiles: people, locale, input: { relationship: kind } });
      const rec = loveRecord(ids, title, locale, kind);
      patchRecord(rec.id, { reading, input: { relationship: kind }, memo: partner ? `relationship reading (${kind}) with the user's ${partner.relation}` : 'own love pattern' });
    } catch {
      setError(zh ? '解读生成失败，请重试。' : 'The reading failed. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppShell wide>
      <ScopedArea scope={SCOPE}>
        <ModuleHeader crumb={zh ? '恋爱关系' : 'Love'} locale={locale} subtitle={partner ? `${relationLabel(partner.relation, locale)} · ${KINDS.find((k) => k.value === kind)?.[locale]}` : zh ? '单看自己 · 可选择对方合盘' : 'Just you · or pick someone to compare'} title={title} />

        {/* Who */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <button aria-pressed={!partner} className={`rounded-full border px-3.5 py-1.5 text-sm ${!partner ? 'border-[#a0577a] bg-[#a0577a] text-white' : 'border-[#1f2a44]/20 text-[#1f2a44]/75'}`} onClick={() => setPartnerId('')} type="button">
            {zh ? '只看我' : 'Just me'}
          </button>
          {candidates.map((p) => (
            <button aria-pressed={p.id === partnerId} className={`rounded-full border px-3.5 py-1.5 text-sm ${p.id === partnerId ? 'border-[#a0577a] bg-[#a0577a] text-white' : 'border-[#1f2a44]/20 text-[#1f2a44]/75'}`} key={p.id} onClick={() => setPartnerId(p.id)} type="button">
              <Heart aria-hidden className="mr-1 inline size-3.5" />
              {p.name}
            </button>
          ))}
          <button className="rounded-full border border-dashed border-[#1f2a44]/30 px-3.5 py-1.5 text-sm text-[#1f2a44]/70" onClick={() => setAdding((v) => !v)} type="button">
            <Plus aria-hidden className="mr-1 inline size-3.5" />
            {zh ? '添加对方' : 'Add someone'}
          </button>
          <Link className="ml-auto inline-flex items-center gap-1 text-sm text-[#1f2a44]/60 underline-offset-4 hover:underline" href="/match">
            <Send aria-hidden className="size-3.5" />
            {zh ? '不知道对方生日？发邀请让 TA 填' : 'Don’t know their birthday? Send an invite'}
          </Link>
        </div>
        {adding ? (
          <div className="sheet mt-4 p-5">
            <ProfileForm
              compact
              initial={{ relation: 'partner' }}
              locale={locale}
              onSubmit={(p) => {
                const saved = save(p);
                setAdding(false);
                setPartnerId(saved.id);
              }}
              submitLabel={zh ? '保存并合盘' : 'Save and compare'}
            />
          </div>
        ) : null}
        {partner ? (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {KINDS.map((k) => (
              <button aria-pressed={kind === k.value} className={`rounded-full px-3 py-1 text-xs ${kind === k.value ? 'bg-[#1f2a44] text-white' : 'bg-[#1f2a44]/6 text-[#1f2a44]/70'}`} key={k.value} onClick={() => setKind(k.value)} type="button">
                {k[locale]}
              </button>
            ))}
          </div>
        ) : null}

        {!chart ? (
          <div className="mt-6 h-72 animate-pulse rounded-[1.5rem] bg-[#1f2a44]/8" />
        ) : (
          <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <section className="min-w-0 space-y-5">
              {chart.match && partner ? (
                <div className="sheet p-5" style={{ background: 'linear-gradient(150deg,#f6e6ec,#f6f8f2 70%)' }}>
                  <div className="flex items-center gap-5">
                    <div className="relative grid size-24 shrink-0 place-items-center">
                      <svg aria-hidden className="absolute inset-0 -rotate-90" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" fill="none" r="44" stroke="#1f2a4418" strokeWidth="8" />
                        <circle cx="50" cy="50" fill="none" r="44" stroke="#a0577a" strokeDasharray={`${Math.round(276 * chart.match.score / 100)} 276`} strokeLinecap="round" strokeWidth="8" />
                      </svg>
                      <span className="font-serif text-3xl font-semibold text-[#1f2a44]">{chart.match.score}</span>
                    </div>
                    <div className="min-w-0 flex-1 space-y-2">
                      {(
                        [
                          ['spark', zh ? '吸引' : 'Spark'],
                          ['ease', zh ? '相处' : 'Ease'],
                          ['growth', zh ? '成长' : 'Growth'],
                        ] as const
                      ).map(([key, label]) => (
                        <div className="flex items-center gap-2 text-sm" key={key}>
                          <span className="w-10 text-[#1f2a44]/65">{label}</span>
                          <span className="h-2 flex-1 overflow-hidden rounded-full bg-[#1f2a44]/10">
                            <span className="block h-full rounded-full bg-[#a0577a]" style={{ width: `${chart.match!.dimensions[key]}%` }} />
                          </span>
                          <span className="w-7 text-right text-xs text-[#1f2a44]/60">{chart.match!.dimensions[key]}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <p className="mt-3 text-xs text-[#1f2a44]/50">{zh ? '分数是传统合婚规则的结构化汇总，用来看相处模式，不是能否在一起的判决。' : 'The score summarises traditional compatibility rules. It describes dynamics, not whether you should be together.'}</p>
                </div>
              ) : null}

              {chart.match && partner ? (
                <div className="grid grid-cols-2 gap-3">
                  <button className="sheet p-4 text-left" onClick={() => sheets.setTerm({ term: RELATION_META[chart.match!.spousePalaces[0]].term || '夫妻' })} type="button">
                    <p className="text-xs text-[#1f2a44]/55">{zh ? '夫妻宫（日支）' : 'Spouse palaces (day branch)'}</p>
                    <p className="font-han mt-1 text-xl font-semibold text-[#1f2a44]">{chart.a.spousePalaceBranch} · {chart.b?.spousePalaceBranch}</p>
                    <p className="text-sm text-[#1f2a44]/65">{chart.match.spousePalaces.map((k) => (zh ? RELATION_META[k].zh : RELATION_META[k].en)).join(' / ')}</p>
                  </button>
                  <button className="sheet p-4 text-left" onClick={() => sheets.setTerm({ term: RELATION_META[chart.match!.zodiac[0]].term || '太岁' })} type="button">
                    <p className="text-xs text-[#1f2a44]/55">{zh ? '生肖' : 'Zodiac'}</p>
                    <p className="font-han mt-1 text-xl font-semibold text-[#1f2a44]">{animalOf(chart.match.years[0]).glyph} · {animalOf(chart.match.years[1]).glyph}</p>
                    <p className="text-sm text-[#1f2a44]/65">{chart.match.zodiac.map((k) => (zh ? RELATION_META[k].zh : RELATION_META[k].en)).join(' / ')}</p>
                  </button>
                </div>
              ) : null}

              {chart.match && partner ? (
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-[#1f2a44]">{zh ? '合盘依据' : 'What the charts show'}</h2>
                  <ul className="mt-3 space-y-2">
                    {chart.match.factors.map((f) => (
                      <li key={f.id}>
                        <button
                          className="sheet flex w-full gap-3 p-4 text-left"
                          onClick={() => ask({ kind: 'step', key: `factor-${f.id}`, label: f.title }, `${f.basis}: ${f.detail}`, zh ? `「${f.title}」在我们的关系里具体会怎么表现？` : `How does "${f.title}" show up between us?`)}
                          type="button"
                        >
                          <span aria-hidden className="mt-1.5 size-2.5 shrink-0 rounded-full" style={{ background: TONE[f.tone] }} />
                          <span className="min-w-0">
                            <span className="block font-semibold text-[#1f2a44]">{f.title}</span>
                            <span className="mt-0.5 block text-sm leading-6 text-[#1f2a44]/75">{f.detail}</span>
                            <span className="font-han mt-1 block text-xs text-[#1f2a44]/45">{f.basis}</span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {/* Each person's love stars */}
              <div className={`grid gap-3 ${partner ? 'sm:grid-cols-2' : ''}`}>
                {[{ p: me, l: chart.a }, ...(partner && chart.b ? [{ p: partner, l: chart.b }] : [])].map(({ p, l }) => (
                  <div className="sheet space-y-3 p-5" key={p.id}>
                    <p className="font-semibold text-[#1f2a44]">{p.name}{zh ? '的感情星' : '’s love markers'}</p>
                    <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
                      <button className="text-left" onClick={() => sheets.setTerm({ term: '夫妻' })} type="button">
                        <dt className="text-xs text-[#1f2a44]/55">{zh ? '夫妻宫' : 'Spouse palace'}</dt>
                        <dd className="font-han text-lg">{l.spousePalaceBranch}</dd>
                      </button>
                      <button className="text-left" onClick={() => sheets.setTerm({ term: '桃花' })} type="button">
                        <dt className="text-xs text-[#1f2a44]/55">{zh ? '桃花位' : 'Peach blossom'}</dt>
                        <dd className="font-han text-lg">{l.peachBlossomBranch}{l.peachBlossomInChart.length ? (zh ? '（盘中有）' : ' (in chart)') : ''}</dd>
                      </button>
                      <button className="text-left" onClick={() => sheets.setTerm({ term: '红鸾' })} type="button">
                        <dt className="text-xs text-[#1f2a44]/55">{zh ? '红鸾 / 天喜' : 'Red Phoenix / Joy'}</dt>
                        <dd className="font-han text-lg">{l.hongLuan} / {l.tianXi}</dd>
                      </button>
                      <div>
                        <dt className="text-xs text-[#1f2a44]/55">{zh ? '财星 / 官杀' : 'Wealth / Officer stars'}</dt>
                        <dd className="text-lg">{l.traditionalWealthStars.length} / {l.traditionalOfficerStars.length}</dd>
                      </div>
                    </dl>
                    {l.comingTriggers.length ? (
                      <div>
                        <p className="text-xs text-[#1f2a44]/55">{zh ? '近几年感情引动' : 'Coming romance triggers'}</p>
                        <ul className="mt-1 space-y-1">
                          {l.comingTriggers.map((t) => (
                            <li key={t}>
                              <button className="font-han text-left text-sm text-[#1f2a44]/80 underline decoration-dotted underline-offset-4" onClick={() => ask({ kind: 'section', key: `trigger-${p.id}-${t.slice(0, 4)}`, label: t }, t, zh ? `${t}，对${p.relation === 'self' ? '我' : '对方'}的感情意味着什么？` : `What does ${t} mean for ${p.relation === 'self' ? 'my' : 'their'} love life?`)} type="button">
                                {t}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
              {!partner ? (
                <p className="text-sm text-[#1f2a44]/60">{zh ? '想看和某人的合盘？在上方选择或添加对方。' : 'Want to compare with someone? Pick or add them above.'}</p>
              ) : null}
            </section>

            <section className="min-w-0 space-y-8">
              <ReadingBlock
                busy={busy}
                cta={zh ? (partner ? '生成合盘解读' : '生成感情解读') : partner ? 'Write our reading' : 'Write my love reading'}
                error={error}
                icons={{ attraction: '吸', communication: '言', friction: '摩', longterm: '久', timing: '时', advice: '行', pattern: '情', ideal: '配', blocks: '阻' }}
                intro={
                  partner
                    ? zh ? '日主互动、夫妻宫合冲、桃花互见、生肖和紫微夫妻宫，一条条推给你看。' : 'Day Masters, spouse palaces, peach blossom links, zodiac and Zi Wei spouse palaces, reasoned point by point.'
                    : zh ? '夫妻宫、配偶星、桃花红鸾和紫微夫妻宫，说清楚你怎么爱、适合谁、什么时候更容易遇到。' : 'Spouse palace, partner stars, peach blossom and the Zi Wei spouse palace: how you love, who suits you and when.'
                }
                introTitle={partner ? (zh ? '你们之间的推理' : 'The reasoning between you') : zh ? '你的感情模式' : 'Your love pattern'}
                label={zh ? 'AI 感情解读' : 'AI love reading'}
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
        <ModuleSheets locale={locale} profiles={people as Profile[]} scope={SCOPE} sheets={sheets} />
      </ScopedArea>
    </AppShell>
  );
}
