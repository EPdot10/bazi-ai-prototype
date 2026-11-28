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
import type { xiaoLiuRen } from '@/lib/divination';
import { useLocale, useRecords } from '@/lib/client/store';
import { ELEMENT_META } from '@/lib/content/day-masters';
import type { MingRecord } from '@/lib/records';
import { LIU_REN, liuRenPalace } from '@/lib/xiaoliuren';

type Cast = ReturnType<typeof xiaoLiuRen>;
const SCOPE = ['find' as const, 'concept' as const];
const ITEMS = { zh: ['钥匙', '手机', '钱包', '证件', '耳机', '首饰', '文件', '眼镜'], en: ['Keys', 'Phone', 'Wallet', 'ID card', 'Earbuds', 'Jewellery', 'Documents', 'Glasses'] };
const PLACES = { zh: ['家里', '办公室', '车上', '外面', '不确定'], en: ['At home', 'At work', 'In a car', 'Out and about', 'Not sure'] };
/** Palm layout: index, middle and ring fingers, upper then lower joints. */
const PALM = ['留连', '速喜', '赤口', '大安', '空亡', '小吉'];
const STAGE = { month: { zh: '月', en: 'M' }, day: { zh: '日', en: 'D' }, hour: { zh: '时', en: 'H' } };

const castCache = new Map<string, Cast>();

export default function FindPage() {
  const [locale] = useLocale();
  const zh = locale === 'zh';
  const records = useRecords();
  const [recordId, setRecordId] = useState<string | null>(null);
  const [item, setItem] = useState('');
  const [where, setWhere] = useState('');
  const [when, setWhen] = useState('');
  const [notes, setNotes] = useState('');
  const [cast, setCast] = useState<Cast | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const sheets = useModuleSheets();

  useEffect(() => {
    const r = new URLSearchParams(window.location.search).get('r');
    if (r) queueMicrotask(() => setRecordId(r));
  }, []);

  const record = useMemo<MingRecord | null>(() => records.find((r) => r.id === recordId) ?? null, [records, recordId]);
  const history = records.filter((r) => r.module === 'find').sort((a, b) => b.createdAt - a.createdAt);

  useEffect(() => {
    if (!record?.input?.castAt) return;
    const hit = castCache.get(record.id);
    if (hit) {
      queueMicrotask(() => setCast(hit));
      return;
    }
    let cancelled = false;
    fetchModuleChart<Cast>('find', { input: record.input })
      .then((c) => {
        castCache.set(record.id, c);
        if (!cancelled) setCast(c);
      })
      .catch(() => !cancelled && setError(zh ? '起课失败。' : 'Could not cast.'));
    return () => {
      cancelled = true;
    };
  }, [record, zh]);

  async function interpret(rec: MingRecord) {
    setBusy(true);
    setError('');
    try {
      const reading = await fetchModuleReading('find', { input: rec.input, locale, withMemory: false });
      patchRecord(rec.id, { reading });
    } catch {
      setError(zh ? '解读失败，请重试。' : 'The reading failed. Try again.');
    } finally {
      setBusy(false);
    }
  }

  async function start() {
    if (!item.trim()) return;
    const input = {
      item: item.trim().slice(0, 80),
      lostWhere: where.trim().slice(0, 120),
      lostWhen: when.trim().slice(0, 60),
      notes: notes.trim().slice(0, 300),
      castAt: new Date().toISOString(),
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    };
    const rec = createRecord({ module: 'find', title: zh ? `寻找：${input.item}` : `Finding: ${input.item}`, locale, input, memo: `寻物：${input.item}` });
    window.history.replaceState(null, '', `/find?r=${rec.id}`);
    setRecordId(rec.id);
    await interpret(rec);
  }

  function reset() {
    setRecordId(null);
    setCast(null);
    setItem('');
    setWhere('');
    setWhen('');
    setNotes('');
    setError('');
    window.history.replaceState(null, '', '/find');
  }

  const result = cast ? liuRenPalace(cast.result.key) : null;

  return (
    <AppShell wide>
      <ScopedArea scope={SCOPE}>
        <ModuleHeader crumb={zh ? '寻物' : 'Find'} locale={locale} subtitle={zh ? '小六壬起课 + 实用找寻清单' : 'Xiao Liu Ren plus a practical search plan'} title={zh ? '寻物' : 'Find a lost item'}>
          {record ? (
            <button className="btn btn-ghost min-h-10 text-sm" onClick={reset} type="button">
              <Plus aria-hidden className="size-4" />
              {zh ? '找另一样东西' : 'Find something else'}
            </button>
          ) : null}
        </ModuleHeader>

        {!record ? (
          <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
            <section className="sheet min-w-0 space-y-5 p-5">
              <div>
                <label className="label" htmlFor="find-item">{zh ? '丢了什么？' : 'What is missing?'}</label>
                <input className="field mt-2" id="find-item" maxLength={80} onChange={(e) => setItem(e.target.value)} placeholder={zh ? '例如：家门钥匙' : 'e.g. front door keys'} value={item} />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {ITEMS[locale].map((x) => (
                    <button className="rounded-full bg-[#1f2a44]/6 px-3 py-1 text-sm text-[#1f2a44]/75" key={x} onClick={() => setItem(x)} type="button">{x}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="label" htmlFor="find-where">{zh ? '最后一次在哪里见到？' : 'Where did you last see it?'}</label>
                <input className="field mt-2" id="find-where" maxLength={120} onChange={(e) => setWhere(e.target.value)} placeholder={zh ? '例如：回家后放在玄关附近' : 'e.g. near the front door after coming home'} value={where} />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {PLACES[locale].map((x) => (
                    <button className="rounded-full bg-[#1f2a44]/6 px-3 py-1 text-sm text-[#1f2a44]/75" key={x} onClick={() => setWhere(x)} type="button">{x}</button>
                  ))}
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="find-when">{zh ? '大概什么时候发现不见？' : 'When did you notice?'}</label>
                  <input className="field mt-2" id="find-when" maxLength={60} onChange={(e) => setWhen(e.target.value)} placeholder={zh ? '例如：今天早上出门前' : 'e.g. this morning'} value={when} />
                </div>
                <div>
                  <label className="label" htmlFor="find-notes">{zh ? '补充（可选）' : 'Anything else (optional)'}</label>
                  <input className="field mt-2" id="find-notes" maxLength={300} onChange={(e) => setNotes(e.target.value)} placeholder={zh ? '例如：昨晚有朋友来过' : 'e.g. friends came over last night'} value={notes} />
                </div>
              </div>
              <button className="btn btn-seal w-full" disabled={!item.trim() || busy} onClick={start} type="button">
                {busy ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : null}
                {zh ? '以此刻起课' : 'Cast for this moment'}
              </button>
              <p className="hint">{zh ? '小六壬以起课那一刻的农历月、日、时推算。宠物或人员走失请立即联系当地相关机构。' : 'Xiao Liu Ren counts from the lunar month, day and hour of this moment. For a missing pet or person, contact local services right away.'}</p>
            </section>
            <section className="min-w-0">
              <h2 className="font-serif text-2xl font-semibold text-[#1f2a44]">{zh ? '找过的东西' : 'Earlier searches'}</h2>
              {history.length ? (
                <ul className="mt-3 space-y-2">
                  {history.map((h) => (
                    <li key={h.id}>
                      <Link className="sheet flex items-center gap-3 p-4" href={`/find?r=${h.id}`}>
                        <span className="font-han grid size-10 shrink-0 place-items-center rounded-xl bg-[#3f6b4b] text-[#f6f8f2]">寻</span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium text-[#1f2a44]">{h.input?.item}</span>
                          <span className="block truncate text-sm text-[#1f2a44]/55">{new Date(h.createdAt).toLocaleDateString()} · {h.reading?.headline ?? ''}</span>
                        </span>
                        <ChevronRight aria-hidden className="size-4 text-[#1f2a44]/40" />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm leading-6 text-[#1f2a44]/60">{zh ? '这里会保存你每次的起课和找寻建议。' : 'Each cast and search plan is saved here.'}</p>
              )}
            </section>
          </div>
        ) : (
          <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <section className="min-w-0 space-y-5">
              <div className="sheet p-5">
                <p className="text-sm text-[#1f2a44]/55">{zh ? '寻找' : 'Looking for'}</p>
                <p className="mt-1 font-serif text-2xl text-[#1f2a44]">{record.input?.item}</p>
                <p className="mt-1 text-sm text-[#1f2a44]/65">{[record.input?.lostWhere, record.input?.lostWhen].filter(Boolean).join(' · ')}</p>
              </div>
              {cast && result ? (
                <>
                  <div className="rounded-[1.75rem] p-6 text-[#f6f8f2]" style={{ background: ELEMENT_META[result.element].color }}>
                    <p className="font-han text-sm text-white/75">{cast.calendar.local} · {cast.calendar.lunarDate} {cast.calendar.hourBranch}时</p>
                    <div className="mt-2 flex items-end gap-4">
                      <button className="font-han text-6xl font-bold" onClick={() => sheets.setTerm({ term: result.key })} type="button">{result.key}</button>
                      <div className="pb-2 text-sm">
                        <p>{zh ? `五行属${ELEMENT_META[result.element].zh} · ${result.spirit}` : `${ELEMENT_META[result.element].en} · ${result.spirit}`}</p>
                        <p className="font-semibold">{zh ? `方位：${result.direction.zh}` : `Direction: ${result.direction.en}`}</p>
                      </div>
                    </div>
                    <p className="mt-3 leading-7 text-white/90">{result[locale]}</p>
                  </div>
                  <div className="sheet p-5">
                    <p className="text-sm font-semibold text-[#1f2a44]">
                      <button className="underline decoration-dotted underline-offset-4" onClick={() => sheets.setTerm({ term: '小六壬' })} type="button">{zh ? '掌诀推算' : 'Counting on the palm'}</button>
                    </p>
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {PALM.map((key) => {
                        const p = LIU_REN.find((x) => x.key === key)!;
                        const marks = cast.steps.filter((s) => s.palace === key);
                        const final = cast.result.key === key;
                        return (
                          <button
                            className={`relative rounded-2xl border p-3 text-center ${final ? 'border-transparent text-white' : 'border-[#1f2a44]/12 bg-[#f6f8f2]'}`}
                            key={key}
                            onClick={() => sheets.setTerm({ term: key })}
                            style={final ? { background: ELEMENT_META[p.element].color } : undefined}
                            type="button"
                          >
                            <span className="font-han block text-xl font-bold">{key}</span>
                            <span className={`block text-[11px] ${final ? 'text-white/80' : 'text-[#1f2a44]/50'}`}>{zh ? p.direction.zh : p.direction.en}</span>
                            {marks.length ? (
                              <span className="absolute top-1 right-1 flex gap-0.5">
                                {marks.map((m) => (
                                  <span className={`grid size-4 place-items-center rounded-full text-[9px] ${final ? 'bg-white text-[#1f2a44]' : 'bg-[#1f2a44] text-white'}`} key={m.stage}>{STAGE[m.stage][locale]}</span>
                                ))}
                              </span>
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                    <ol className="mt-4 space-y-1 text-sm text-[#1f2a44]/75">
                      {cast.steps.map((s) => (
                        <li key={s.stage}>
                          {zh
                            ? `${s.stage === 'month' ? `农历${s.count}月，从大安起数` : s.stage === 'day' ? `${s.count}日，从月宫起数` : `第${s.count}个时辰（${cast.calendar.hourBranch}时），从日宫起数`} → ${s.palace}`
                            : `${s.stage === 'month' ? `Lunar month ${s.count}, counting from 大安` : s.stage === 'day' ? `Day ${s.count}, from the month palace` : `Hour ${s.count} (${cast.calendar.hourBranch}), from the day palace`} → ${s.palace}`}
                        </li>
                      ))}
                    </ol>
                  </div>
                </>
              ) : (
                <div className="h-80 animate-pulse rounded-[1.5rem] bg-[#1f2a44]/8" />
              )}
            </section>
            <section className="min-w-0 space-y-8">
              <ReadingBlock
                busy={busy}
                cta={zh ? '生成找寻建议' : 'Write the search plan'}
                error={error}
                icons={{ reading: '课', where: '方', people: '人', timing: '时', checklist: '寻' }}
                intro={zh ? '结合课象、方位和你最后见到它的地方，给出有顺序的找寻清单。' : 'Combines the palace, its direction and where you last saw it into an ordered search plan.'}
                introTitle={zh ? '从哪里开始找' : 'Where to start looking'}
                label={zh ? 'AI 寻物建议' : 'AI search plan'}
                locale={locale}
                onAsk={(anchor, context) => sheets.openThread(record.id, anchor, { context })}
                onGenerate={() => void interpret(record)}
                onTerm={(t) => sheets.setTerm({ term: t })}
                reading={record.reading}
              />
              {busy && !record.reading ? (
                <p className="flex items-center gap-2 text-[#1f2a44]/60">
                  <LoaderCircle aria-hidden className="size-4 animate-spin" />
                  {zh ? '正在推算，约 15 秒…' : 'Working, about 15 seconds…'}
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
