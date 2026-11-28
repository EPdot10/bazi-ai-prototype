'use client';

import Link from '@/components/link';

import { AppShell } from '@/components/app-shell';
import { useLocale } from '@/lib/client/store';
import { DAY_MASTERS, ELEMENT_META } from '@/lib/content/day-masters';

export default function DayMastersPage() {
  const [locale] = useLocale();
  const zh = locale === 'zh';
  return (
    <AppShell wide>
      <h1 className="max-w-3xl font-serif text-4xl font-semibold text-[#1f2a44] sm:text-5xl">
        {zh ? '八字的十种日主' : 'The ten Day Masters of BaZi'}
      </h1>
      <p className="mt-4 max-w-2xl leading-8 text-[#1f2a44]/75">
        {zh
          ? '八字由出生的年、月、日、时四柱组成，每柱一个天干、一个地支。出生那天的天干叫「日主」，代表你自己。十个天干分属木火土金水五行，各有阴阳，于是有了十种性格原型。'
          : 'A BaZi chart has four pillars, for the year, month, day and hour of birth, each made of a heavenly stem and an earthly branch. The stem of your birth day is your Day Master: the part of the chart that is you. Ten stems across five elements, each yin or yang, give ten archetypes.'}
      </p>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {DAY_MASTERS.map((dm) => (
          <li key={dm.slug}>
            <Link className="block h-full rounded-[1.5rem] p-5 text-[#f6f8f2] transition-transform hover:-translate-y-0.5" href={`/day-masters/${dm.slug}`} style={{ background: ELEMENT_META[dm.element].color }}>
              <span className="font-han block text-7xl leading-none font-bold" lang="zh">{dm.stem}</span>
              <span className="mt-4 block font-serif text-xl font-semibold">{dm[locale].image}</span>
              <span className="block text-sm text-white/75">{zh ? dm.zh.title : `${dm.pinyin} · ${dm.en.title}`}</span>
              <span className="mt-3 block text-sm leading-6 text-white/85">{dm[locale].tagline}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="sheet mt-12 flex flex-wrap items-center justify-between gap-4 p-6">
        <p className="font-serif text-2xl text-[#1f2a44]">{zh ? '不知道自己是哪一种？' : 'Not sure which one you are?'}</p>
        <Link className="btn btn-seal" href="/">{zh ? '30 秒找到我的日主' : 'Find my Day Master in 30 seconds'}</Link>
      </div>
    </AppShell>
  );
}
