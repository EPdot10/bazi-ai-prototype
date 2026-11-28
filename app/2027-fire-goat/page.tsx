'use client';

import Link from '@/components/link';

import { AppShell } from '@/components/app-shell';
import { YearSeal } from '@/components/art';
import { useChart, useLocale, useProfiles } from '@/lib/client/store';
import { DAY_MASTERS, ELEMENT_META } from '@/lib/content/day-masters';
import { tenGodOf } from '@/lib/content/ten-god';
import { YEAR_2027 } from '@/lib/content/year-2027';

export default function FireGoatPage() {
  const [locale] = useLocale();
  const zh = locale === 'zh';
  const { self } = useProfiles();
  const { chart } = useChart(self);
  const mine = chart?.dayMaster;
  const ordered = mine ? [...DAY_MASTERS].sort((a, b) => (a.stem === mine ? -1 : b.stem === mine ? 1 : 0)) : DAY_MASTERS;
  return (
    <AppShell wide>
      <section className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">
        <div className="max-w-2xl">
          <p className="font-han text-xl text-[#c2402f]">丁未 · 火羊年</p>
          <h1 className="mt-2 font-serif text-4xl leading-tight font-semibold text-[#1f2a44] sm:text-5xl">
            {zh ? '2027 火羊年：对你的日主意味着什么' : '2027, the Fire Goat year: what it means for your Day Master'}
          </h1>
          <div className="prose-ming mt-5 text-[1.05rem] text-[#1f2a44]/78">
            <p>
              {zh
                ? '2027 年农历新年是 2 月 6 日。不过在八字里，新的一年从立春（2 月 4 日前后）开始算。这一年的干支是丁未：天干丁火，像烛火一样温暖、专注；地支未土，是夏末温热的土，生肖为羊。'
                : 'Chinese New Year 2027 falls on 6 February, but in BaZi the year turns at the Start of Spring, around 4 February. The year is Ding Wei: Ding is Yin Fire, the focused warmth of a candle, and Wei is the warm earth of late summer, the Goat.'}
            </p>
            <p>
              {zh
                ? '同一个流年，对十种日主的意义完全不同。下面每一段，都是根据流年天干与日主的关系（十神）写的。'
                : 'The same year lands very differently on each Day Master. Each outlook below follows the classical relationship between the year’s stem and yours.'}
            </p>
          </div>
        </div>
        <YearSeal branch="未" className="mx-auto w-48 sm:w-60" stem="丁" />
      </section>

      {!mine ? (
        <div className="sheet mt-10 flex flex-wrap items-center justify-between gap-4 p-6">
          <p className="text-[#1f2a44]/80">{zh ? '还不知道自己的日主？先算一下，你的那一段会排在最前面。' : 'Don’t know your Day Master yet? Find it and yours will appear first.'}</p>
          <Link className="btn btn-seal" href="/">{zh ? '找到我的日主' : 'Find my Day Master'}</Link>
        </div>
      ) : null}

      <ul className="mt-10 grid gap-4 md:grid-cols-2">
        {ordered.map((dm) => {
          const god = tenGodOf(dm.stem, '丁');
          const copy = YEAR_2027[god][locale];
          const isMine = dm.stem === mine;
          return (
            <li className={`sheet p-6 ${isMine ? 'ring-2 ring-[#c2402f] md:col-span-2' : ''}`} id={dm.slug} key={dm.slug}>
              <div className="flex items-center gap-4">
                <span className="font-han grid size-14 shrink-0 place-items-center rounded-2xl text-3xl font-bold text-[#f6f8f2]" lang="zh" style={{ background: ELEMENT_META[dm.element].color }}>
                  {dm.stem}
                </span>
                <div>
                  <p className="text-sm text-[#1f2a44]/60">
                    {isMine ? (zh ? '你的日主 · ' : 'Your Day Master · ') : ''}
                    {dm[locale].title}, {dm[locale].image}
                  </p>
                  <h2 className="font-serif text-2xl font-semibold text-[#1f2a44]">{copy.headline}</h2>
                </div>
              </div>
              <p className="mt-4 leading-7 text-[#1f2a44]/80">{copy.body}</p>
              <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <dt className="text-sm font-semibold text-[#3f6b4b]">{zh ? '顺势而为' : 'Lean into'}</dt>
                  <dd className="mt-1 text-[#1f2a44]/80">{copy.lean}</dd>
                </div>
                <div>
                  <dt className="text-sm font-semibold text-[#c2402f]">{zh ? '小心' : 'Be careful with'}</dt>
                  <dd className="mt-1 text-[#1f2a44]/80">{copy.careful}</dd>
                </div>
              </dl>
              <p className="font-han mt-4 text-xs text-[#1f2a44]/50" lang="zh">丁 → {dm.stem}：{god}</p>
            </li>
          );
        })}
      </ul>
      <p className="hint mt-8 max-w-2xl">
        {zh
          ? '这是只按日主的大致解读。你自己的流年还取决于完整四柱、大运和地支关系，可以在「我的命盘」里看人生详解。'
          : 'This is a Day Master-level outline. Your own year also depends on your full chart, your luck cycle and the branch relationships, which your life reading covers.'}
      </p>
    </AppShell>
  );
}
