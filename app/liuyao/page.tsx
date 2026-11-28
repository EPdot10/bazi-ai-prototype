'use client';

import { ChevronRight, LoaderCircle, Plus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { AppShell } from '@/components/app-shell';
import Link from '@/components/link';
import {
  createRecord,
  fetchModuleChart,
  fetchModuleReading,
  ModuleHeader,
  ModuleSheets,
  patchRecord,
  ReadingBlock,
  ScopedArea,
  ThreadList,
  useModuleSheets,
} from '@/components/module-kit';
import type { LiuyaoCast } from '@/lib/divination';
import { useLocale, useRecords } from '@/lib/client/store';
import { ELEMENT_META } from '@/lib/content/day-masters';
import { castCoinLine, type CoinLine } from '@/lib/iching';
import type { MingRecord } from '@/lib/records';

const SCOPE = ['liuyao' as const, 'concept' as const];
const CATEGORIES = [
  { value: 'career', zh: '事业工作', en: 'Work' },
  { value: 'love', zh: '感情', en: 'Love' },
  { value: 'money', zh: '财运', en: 'Money' },
  { value: 'study', zh: '考试学业', en: 'Study' },
  { value: 'deal', zh: '合作交易', en: 'Deals' },
  { value: 'travel', zh: '出行搬迁', en: 'Travel / moving' },
  { value: 'other', zh: '其他', en: 'Other' },
];
const SPIRIT_COLOR: Record<string, string> = { 青龙: '#3f6b4b', 朱雀: '#b23a2b', 勾陈: '#a0762f', 螣蛇: '#a0762f', 白虎: '#5c6672', 玄武: '#2f4f6b' };

const castCache = new Map<string, LiuyaoCast>();

/** Coin faces for a throw: 字 counts 2, 背 counts 3. */
function faces(line: CoinLine) {
  const backs = line - 6;
  return Array.from({ length: 3 }, (_, i) => (i < backs ? '背' : '字'));
}

export default function LiuyaoPage() {
  const [locale] = useLocale();
  const zh = locale === 'zh';
  const records = useRecords();
  const [recordId, setRecordId] = useState<string | null>(null);
  const [question, setQuestion] = useState('');
  const [category, setCategory] = useState('career');
  const [throws, setThrows] = useState<CoinLine[]>([]);
  const [shaking, setShaking] = useState(false);
  const [cast, setCast] = useState<LiuyaoCast | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const sheets = useModuleSheets();

  useEffect(() => {
    const r = new URLSearchParams(window.location.search).get('r');
    if (r) queueMicrotask(() => setRecordId(r));
  }, []);

  const record = useMemo<MingRecord | null>(() => records.find((r) => r.id === recordId) ?? null, [records, recordId]);
  const history = records.filter((r) => r.module === 'liuyao').sort((a, b) => b.createdAt - a.createdAt);

  useEffect(() => {
    if (!record?.input?.throws) return;
    const hit = castCache.get(record.id);
    if (hit) {
      queueMicrotask(() => setCast(hit));
      return;
    }
    let cancelled = false;
    fetchModuleChart<LiuyaoCast>('liuyao', { input: record.input })
      .then((c) => {
        castCache.set(record.id, c);
        if (!cancelled) setCast(c);
      })
      .catch(() => !cancelled && setError(zh ? '排卦失败。' : 'Could not lay out the hexagram.'));
    return () => {
      cancelled = true;
    };
  }, [record, zh]);

  async function interpret(rec: MingRecord) {
    setBusy(true);
    setError('');
    try {
      const reading = await fetchModuleReading('liuyao', { input: rec.input, locale, withMemory: false });
      patchRecord(rec.id, { reading });
    } catch (caught) {
      setError(
        caught instanceof Error && caught.message === 'crisis'
          ? zh ? '这个问题我们更希望你直接找身边的人或专业人士聊聊。如果你有危险，请立刻联系当地紧急服务。' : 'This sounds like something to talk through with a person you trust or a professional. If you are in danger, contact local emergency services now.'
          : zh ? '解卦失败，请重试。' : 'The interpretation failed. Try again.',
      );
    } finally {
      setBusy(false);
    }
  }

  function throwOnce() {
    if (shaking || throws.length >= 6) return;
    setShaking(true);
    const next = [...throws, castCoinLine()];
    window.setTimeout(() => {
      setThrows(next);
      setShaking(false);
      if (next.length === 6) void finish(next);
    }, 650);
  }

  function throwAll() {
    const all = Array.from({ length: 6 - throws.length }, () => castCoinLine());
    const next = [...throws, ...all];
    setThrows(next);
    void finish(next);
  }

  async function finish(lines: CoinLine[]) {
    const input = {
      question: question.trim().slice(0, 300),
      category,
      throws: lines,
      castAt: new Date().toISOString(),
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    };
    const rec = createRecord({ module: 'liuyao', title: input.question.slice(0, 40), locale, input, memo: `六爻问：${input.question.slice(0, 120)}` });
    window.history.replaceState(null, '', `/liuyao?r=${rec.id}`);
    setRecordId(rec.id);
    await interpret(rec);
  }

  function reset() {
    setRecordId(null);
    setCast(null);
    setThrows([]);
    setQuestion('');
    setError('');
    window.history.replaceState(null, '', '/liuyao');
  }

  function ask(anchor: Parameters<typeof sheets.openThread>[1], context?: string, auto?: string) {
    if (record) sheets.openThread(record.id, anchor, { context, auto });
  }

  return (
    <AppShell wide>
      <ScopedArea scope={SCOPE}>
        <ModuleHeader crumb={zh ? '六爻' : 'Six Yao'} locale={locale} subtitle={zh ? '一事一占：针对一个具体问题起卦' : 'One question, one cast'} title={zh ? '六爻占卜' : 'Six Yao divination'}>
          {record ? (
            <button className="btn btn-ghost min-h-10 text-sm" onClick={reset} type="button">
              <Plus aria-hidden className="size-4" />
              {zh ? '再问一件事' : 'Ask something new'}
            </button>
          ) : null}
        </ModuleHeader>

        {!record ? (
          <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
            <section className="min-w-0 space-y-5">
              {throws.length === 0 ? (
                <div className="sheet space-y-4 p-5">
                  <div>
                    <label className="label" htmlFor="liuyao-q">{zh ? '你想问什么？' : 'What is your question?'}</label>
                    <textarea
                      className="field mt-2 min-h-24"
                      id="liuyao-q"
                      maxLength={300}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder={zh ? '例如：这次跳槽去 A 公司，半年内发展顺利吗？' : 'e.g. If I take the offer from company A, will the first six months go well?'}
                      value={question}
                    />
                    <p className="hint mt-1">{zh ? '问得越具体越好：一件事、一个时间范围。健康和法律问题请同时咨询专业人士。' : 'Be specific: one matter and a time frame. For health or legal matters, also consult a professional.'}</p>
                  </div>
                  <div>
                    <p className="label">{zh ? '类别' : 'Topic'}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {CATEGORIES.map((c) => (
                        <button aria-pressed={category === c.value} className={`rounded-full px-3 py-1.5 text-sm ${category === c.value ? 'bg-[#1f2a44] text-white' : 'bg-[#1f2a44]/6 text-[#1f2a44]/70'}`} key={c.value} onClick={() => setCategory(c.value)} type="button">
                          {c[locale]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="sheet p-5">
                  <p className="text-sm text-[#1f2a44]/55">{zh ? '所问之事' : 'Your question'}</p>
                  <p className="mt-1 font-serif text-xl text-[#1f2a44]">{question}</p>
                </div>
              )}

              {/* Casting */}
              <div className="rounded-[1.75rem] bg-[#1f2a44] p-6 text-[#f6f8f2]">
                <p className="text-sm text-[#e7c98d]">{zh ? `摇卦 ${throws.length} / 6` : `Throw ${throws.length} of 6`}</p>
                <div className="mt-4 flex justify-center gap-4">
                  {(throws.length ? faces(throws[throws.length - 1]) : ['字', '字', '字']).map((f, i) => (
                    <span className={`font-han grid size-16 place-items-center rounded-full border-4 border-[#e7c98d] bg-[#b08d4a] text-2xl font-bold text-[#1f2a44] ${shaking ? 'animate-[coin_0.65s_ease-in-out]' : ''}`} key={i}>
                      {shaking ? '' : f}
                    </span>
                  ))}
                </div>
                <div className="mx-auto mt-5 flex max-w-48 flex-col-reverse gap-2">
                  {throws.map((t, i) => (
                    <div className="flex items-center gap-2" key={i}>
                      <span className="w-6 text-right text-[11px] text-white/50">{i + 1}</span>
                      <Line moving={t === 6 || t === 9} yang={t === 7 || t === 9} />
                    </div>
                  ))}
                </div>
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  <button className="btn btn-seal" disabled={!question.trim() || shaking || throws.length >= 6} onClick={throwOnce} type="button">
                    {zh ? (throws.length ? '再摇一次' : '心中默念问题，摇第一次') : throws.length ? 'Throw again' : 'Hold the question in mind and throw'}
                  </button>
                  {throws.length < 6 ? (
                    <button className="btn btn-ghost border-white/30 text-white" disabled={!question.trim() || shaking} onClick={throwAll} type="button">
                      {zh ? '一键起卦' : 'Throw all at once'}
                    </button>
                  ) : null}
                </div>
                <p className="mt-4 text-center text-xs text-white/55">{zh ? '三枚铜钱，字为二、背为三，从下往上起六爻。' : 'Three coins per line, built from the bottom up.'}</p>
              </div>
            </section>

            <section className="min-w-0">
              <h2 className="font-serif text-2xl font-semibold text-[#1f2a44]">{zh ? '我问过的事' : 'Earlier questions'}</h2>
              {history.length ? (
                <ul className="mt-3 space-y-2">
                  {history.map((h) => (
                    <li key={h.id}>
                      <Link className="sheet flex items-center gap-3 p-4" href={`/liuyao?r=${h.id}`}>
                        <span className="font-han grid size-10 shrink-0 place-items-center rounded-xl bg-[#1f2a44] text-[#f6f8f2]">卦</span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium text-[#1f2a44]">{h.input?.question || h.title}</span>
                          <span className="block truncate text-sm text-[#1f2a44]/55">{new Date(h.createdAt).toLocaleDateString()} · {h.reading?.headline ?? ''}</span>
                        </span>
                        <ChevronRight aria-hidden className="size-4 text-[#1f2a44]/40" />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm leading-6 text-[#1f2a44]/60">{zh ? '还没有起过卦。六爻适合问一件具体、近期的事，比如面试、签约、一段关系的走向。' : 'No casts yet. Six Yao suits one specific, near-term matter: an interview, a contract, where a relationship is heading.'}</p>
              )}
            </section>
          </div>
        ) : (
          <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <section className="min-w-0 space-y-5">
              <div className="sheet p-5">
                <p className="text-sm text-[#1f2a44]/55">{zh ? '所问之事' : 'Question'} · {CATEGORIES.find((c) => c.value === record.input?.category)?.[locale]}</p>
                <p className="mt-1 font-serif text-xl text-[#1f2a44]">{record.input?.question}</p>
              </div>
              {cast ? <HexagramTable cast={cast} locale={locale} onTerm={(t) => sheets.setTerm({ term: t })} /> : <div className="h-96 animate-pulse rounded-[1.5rem] bg-[#1f2a44]/8" />}
            </section>
            <section className="min-w-0 space-y-8">
              <ReadingBlock
                busy={busy}
                cta={zh ? '解卦' : 'Interpret'}
                error={error}
                icons={{ answer: '断', usegod: '用', shiying: '世', moving: '动', timing: '期', advice: '行' }}
                intro={zh ? '取用神、看旺衰、论世应、看动变，按步骤推给你看。' : 'Use god, strength, self and other, moving lines: step by step.'}
                introTitle={zh ? '逐步解卦' : 'Step-by-step interpretation'}
                label={zh ? 'AI 解卦' : 'AI interpretation'}
                locale={locale}
                onAsk={(anchor, context) => ask(anchor, context)}
                onGenerate={() => void interpret(record)}
                onTerm={(t) => sheets.setTerm({ term: t })}
                reading={record.reading}
              />
              {busy && !record.reading ? (
                <p className="flex items-center gap-2 text-[#1f2a44]/60">
                  <LoaderCircle aria-hidden className="size-4 animate-spin" />
                  {zh ? '正在解卦，约 20 秒…' : 'Interpreting, about 20 seconds…'}
                </p>
              ) : null}
              <ThreadList locale={locale} onOpen={(t) => sheets.setThread({ id: t.id, recordId: record.id, title: t.anchor.label })} record={record} />
            </section>
          </div>
        )}
        <ModuleSheets locale={locale} profiles={[]} scope={SCOPE} sheets={sheets} />
      </ScopedArea>
    </AppShell>
  );
}

function Line({ yang, moving, light = true }: { yang: boolean; moving: boolean; light?: boolean }) {
  const color = light ? 'bg-[#f6f8f2]' : 'bg-[#1f2a44]';
  return (
    <span className="relative flex h-3 flex-1 items-center gap-2">
      {yang ? <span className={`h-full flex-1 rounded-sm ${color}`} /> : (
        <>
          <span className={`h-full flex-1 rounded-sm ${color}`} />
          <span className={`h-full flex-1 rounded-sm ${color}`} />
        </>
      )}
      {moving ? <span className={`absolute -right-5 text-xs font-bold ${light ? 'text-[#e7c98d]' : 'text-[#c2402f]'}`}>{yang ? '○' : '×'}</span> : null}
    </span>
  );
}

function T({ t, children, className = '', onTerm }: { t: string; children: React.ReactNode; className?: string; onTerm: (t: string) => void }) {
  return (
    <button aria-label={t} className={`rounded px-0.5 hover:bg-[#c2402f]/10 ${className}`} onClick={() => onTerm(t)} type="button">
      {children}
    </button>
  );
}

function HexagramTable({ cast, locale, onTerm }: { cast: LiuyaoCast; locale: 'en' | 'zh'; onTerm: (t: string) => void }) {
  const zh = locale === 'zh';
  const rows = [...cast.original.yao].reverse();
  return (
    <div className="sheet overflow-hidden">
      <div className="flex flex-wrap items-end justify-between gap-2 bg-[#1f2a44] px-5 py-4 text-[#f6f8f2]">
        <div>
          <p className="text-xs text-white/60"><T onTerm={onTerm} t="本卦">{zh ? '本卦' : 'Primary'}</T> · <T onTerm={onTerm} t="卦宫">{cast.original.palace}{zh ? '宫' : ''}</T> · {cast.original.sequence}</p>
          <p className="font-han text-2xl font-bold">{cast.original.name}</p>
        </div>
        {cast.changed ? (
          <div className="text-right">
            <p className="text-xs text-white/60"><T onTerm={onTerm} t="变卦">{zh ? '变卦' : 'Changed'}</T></p>
            <p className="font-han text-2xl font-bold text-[#e7c98d]">{cast.changed.name}</p>
          </div>
        ) : (
          <p className="text-xs text-white/60">{zh ? '六爻安静，无变卦' : 'No moving lines'}</p>
        )}
      </div>
      <p className="font-han border-b border-[#1f2a44]/10 px-5 py-2.5 text-xs text-[#1f2a44]/65">
        {cast.calendar.local} · {cast.calendar.yearGanZhi}年 <T onTerm={onTerm} t="月建">{cast.calendar.monthGanZhi}月</T> <T onTerm={onTerm} t="日辰">{cast.calendar.dayGanZhi}日</T> · <T onTerm={onTerm} t="旬空">{zh ? '旬空' : 'Void'} {cast.calendar.xunKong}</T>
      </p>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-[11px] text-[#1f2a44]/50">
            <th className="py-2 pl-3 text-left font-normal"><T onTerm={onTerm} t="六神">{zh ? '六神' : 'Spirit'}</T></th>
            <th className="text-left font-normal"><T onTerm={onTerm} t="六亲">{zh ? '六亲' : 'Relation'}</T></th>
            <th className="w-[30%] font-normal">{zh ? '爻' : 'Line'}</th>
            <th className="font-normal">{zh ? '世应' : 'S/Y'}</th>
            {cast.changed ? <th className="pr-3 text-left font-normal"><T onTerm={onTerm} t="变卦">{zh ? '变爻' : 'Becomes'}</T></th> : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((y) => {
            const changed = cast.changed?.yao[y.position - 1];
            const isVoid = cast.calendar.xunKong.includes(y.branch);
            return (
              <tr className={`border-t border-[#1f2a44]/8 ${y.isMoving ? 'bg-[#c2402f]/5' : ''}`} key={y.position}>
                <td className="py-2.5 pl-3">
                  <T className="font-han" onTerm={onTerm} t={y.spirit ?? '六神'}><span style={{ color: SPIRIT_COLOR[y.spirit ?? ''] }}>{y.spirit ?? '—'}</span></T>
                </td>
                <td className="font-han">
                  <T onTerm={onTerm} t={y.kin}>{y.kin}</T>{' '}
                  <span style={{ color: ELEMENT_META[y.element].color }}>{y.stem}{y.branch}</span>
                  {isVoid ? <T className="ml-0.5 rounded bg-[#1f2a44]/60 px-1 text-[10px] text-white" onTerm={onTerm} t="旬空">空</T> : null}
                </td>
                <td className="px-2">
                  <span className="flex pr-4">
                    <Line light={false} moving={y.isMoving} yang={y.yang} />
                  </span>
                </td>
                <td className="font-han text-center">
                  {y.isShi ? <T className="rounded bg-[#c2402f] px-1.5 text-white" onTerm={onTerm} t="世爻">世</T> : null}
                  {y.isYing ? <T className="rounded bg-[#1f2a44] px-1.5 text-white" onTerm={onTerm} t="应爻">应</T> : null}
                </td>
                {cast.changed ? (
                  <td className="font-han pr-3 text-[#1f2a44]/70">
                    {y.isMoving && changed ? (
                      <>
                        <T onTerm={onTerm} t={changed.kin}>{changed.kin}</T> <span style={{ color: ELEMENT_META[changed.element].color }}>{changed.stem}{changed.branch}</span>
                      </>
                    ) : null}
                  </td>
                ) : null}
              </tr>
            );
          })}
        </tbody>
      </table>
      {cast.original.hiddenKinCandidates.length ? (
        <p className="font-han border-t border-[#1f2a44]/10 px-5 py-2.5 text-xs text-[#1f2a44]/60">
          <T onTerm={onTerm} t="伏神">{zh ? '伏神' : 'Hidden'}</T>：{cast.original.hiddenKinCandidates.map((h) => `${h.kin}${h.stem}${h.branch}（伏${h.position}爻下）`).join('　')}
        </p>
      ) : null}
      <p className="border-t border-[#1f2a44]/10 px-5 py-2.5 text-xs text-[#1f2a44]/50">{zh ? '○ 老阳动、× 老阴动。点任何术语查看解释。' : '○ moving yang, × moving yin. Tap any term for its meaning.'}</p>
    </div>
  );
}
