'use client';

import { Check, Circle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { AppShell } from '@/components/app-shell';
import Link from '@/components/link';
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
import { useLocale, useProfiles, useRecords } from '@/lib/client/store';
import type { Profile } from '@/lib/profile';
import { readingOf, type MingRecord } from '@/lib/records';

const SCOPE = ['god' as const, 'star' as const, 'ziwei' as const, 'palace' as const, 'zodiac' as const, 'concept' as const];

function synthesisRecord(profile: Profile, locale: 'en' | 'zh') {
  return (
    findRecord((r) => r.module === 'synthesis' && r.profileId === profile.id) ??
    createRecord({ module: 'synthesis', profileId: profile.id, title: locale === 'zh' ? `${profile.name}的综合分析` : `${profile.name}'s synthesis`, locale })
  );
}

export default function SynthesisPage() {
  const [locale] = useLocale();
  const zh = locale === 'zh';
  const { profiles, self } = useProfiles();
  const records = useRecords();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const profile = profiles.find((p) => p.id === selectedId) ?? self ?? profiles[0] ?? null;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const sheets = useModuleSheets();

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get('p');
    if (fromUrl) queueMicrotask(() => setSelectedId(fromUrl));
  }, []);

  const mine = useMemo(() => (profile ? records.filter((r) => r.profileId === profile.id || r.profileIds?.includes(profile.id)) : []), [records, profile]);
  const record = useMemo<MingRecord | null>(() => mine.find((r) => r.module === 'synthesis') ?? null, [mine]);

  if (!profile) {
    return (
      <AppShell>
        <NeedProfile intro={zh ? '综合分析会把八字、紫微、生肖和你做过的测算放在一起互相印证。先填写出生资料。' : 'The synthesis cross-checks BaZi, Zi Wei, zodiac and everything you have read. Start with your birth details.'} locale={locale} title={zh ? '综合分析' : 'Synthesis'} />
      </AppShell>
    );
  }

  const has = (module: MingRecord['module']) => mine.some((r) => r.module === module && readingOf(r));
  const rated = mine.some((r) => r.bazi?.past?.some((w) => w.rating));
  const steps = [
    { key: 'bazi', done: has('bazi'), href: `/bazi?p=${profile.id}`, zh: '八字解读', en: 'BaZi reading' },
    { key: 'past', done: rated, href: `/bazi?p=${profile.id}`, zh: '回看过去并打分', en: 'Rate the look-back' },
    { key: 'ziwei', done: has('ziwei'), href: '/ziwei', zh: '紫微斗数解读', en: 'Zi Wei reading' },
    { key: 'zodiac', done: has('zodiac'), href: '/zodiac', zh: '生肖解读', en: 'Zodiac reading' },
    { key: 'love', done: has('love'), href: '/love', zh: '感情解读', en: 'Love reading' },
  ];
  const doneCount = steps.filter((s) => s.done).length;

  async function generate() {
    if (!profile) return;
    setBusy(true);
    setError('');
    try {
      const reading = await fetchModuleReading('synthesis', { profiles: [profile], locale });
      const rec = synthesisRecord(profile, locale);
      patchRecord(rec.id, { reading, memo: `cross-system synthesis from ${doneCount} saved readings` });
    } catch {
      setError(zh ? '综合分析生成失败，请重试。' : 'The synthesis failed. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppShell wide>
      <ScopedArea scope={SCOPE}>
        <ModuleHeader crumb={zh ? '综合分析' : 'Synthesis'} locale={locale} subtitle={zh ? '八字 × 紫微 × 生肖 × 你的记录' : 'BaZi × Zi Wei × zodiac × your history'} title={zh ? `${profile.name}的综合分析` : `${profile.name}'s synthesis`}>
          <ProfileSwitcher locale={locale} onSelect={setSelectedId} profiles={profiles} selectedId={profile.id} />
        </ModuleHeader>
        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <section className="min-w-0 space-y-4">
            <div className="sheet p-5">
              <p className="font-semibold text-[#1f2a44]">{zh ? `已完成 ${doneCount} / ${steps.length}` : `${doneCount} of ${steps.length} done`}</p>
              <p className="mt-1 text-sm leading-6 text-[#1f2a44]/65">
                {zh ? '系统会自己排出八字、紫微和生肖。你做过的解读、打分和追问越多，综合分析越能找出「多方印证」的结论。' : 'The charts are calculated either way. The more readings, ratings and questions you have saved, the more the synthesis can find conclusions several systems agree on.'}
              </p>
              <ul className="mt-4 space-y-2">
                {steps.map((s) => (
                  <li key={s.key}>
                    <Link className="flex items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-[#1f2a44]/5" href={s.href}>
                      {s.done ? <Check aria-hidden className="size-5 text-[#3f6b4b]" /> : <Circle aria-hidden className="size-5 text-[#1f2a44]/25" />}
                      <span className={s.done ? 'text-[#1f2a44]' : 'text-[#1f2a44]/65'}>{s[locale]}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <p className="text-xs leading-5 text-[#1f2a44]/50">{zh ? '六爻和寻物针对单个问题，不纳入人生综合分析。' : 'Six Yao and Find answer single questions, so they are not part of the life synthesis.'}</p>
          </section>
          <section className="min-w-0 space-y-8">
            <ReadingBlock
              busy={busy}
              cta={zh ? '生成综合分析' : 'Write my synthesis'}
              error={error}
              icons={{ agree: '印', differ: '异', character: '性', career: '业', love: '情', timing: '时', advice: '行' }}
              intro={zh ? '先找出几个体系都指向的结论，再说明分歧。每条依据都标明来自八字、紫微、生肖还是你的记录。约 40 秒。' : 'First the conclusions several systems agree on, then where they differ. Every basis is labelled with its source. About 40 seconds.'}
              introTitle={zh ? '多方印证' : 'Where the systems agree'}
              label={zh ? 'AI 综合分析' : 'AI synthesis'}
              locale={locale}
              onAsk={(anchor, context) => sheets.openThread(synthesisRecord(profile, locale).id, anchor, { context })}
              onGenerate={generate}
              onTerm={(t) => sheets.setTerm({ term: t })}
              reading={record?.reading}
            />
            <ThreadList locale={locale} onOpen={(t) => record && sheets.setThread({ id: t.id, recordId: record.id, title: t.anchor.label })} record={record} />
          </section>
        </div>
        <ModuleSheets locale={locale} profiles={[profile]} scope={SCOPE} sheets={sheets} />
      </ScopedArea>
    </AppShell>
  );
}
