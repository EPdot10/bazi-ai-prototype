'use client';

import Link from '@/components/link';
import { useParams } from 'next/navigation';

import { AppShell } from '@/components/app-shell';
import { DayMasterCard } from '@/components/day-master-card';
import { useLocale } from '@/lib/client/store';
import { DAY_MASTERS, ELEMENT_META, dayMasterBySlug } from '@/lib/content/day-masters';
import { tenGodOf } from '@/lib/content/ten-god';
import { YEAR_2027 } from '@/lib/content/year-2027';

export default function DayMasterPage() {
  const params = useParams<{ slug: string }>();
  const [locale] = useLocale();
  const zh = locale === 'zh';
  const dm = dayMasterBySlug(String(params?.slug ?? ''));
  if (!dm) {
    return (
      <AppShell>
        <h1 className="font-serif text-3xl font-semibold">{zh ? '找不到这个日主' : 'Day Master not found'}</h1>
        <Link className="btn btn-seal mt-6" href="/day-masters">{zh ? '查看全部' : 'See all ten'}</Link>
      </AppShell>
    );
  }
  const copy = dm[locale];
  const color = ELEMENT_META[dm.element].color;
  const partner = DAY_MASTERS.find((d) => d.stem === dm.combinesWith)!;
  const year = YEAR_2027[tenGodOf(dm.stem, '丁')][locale];
  const sections: Array<[string, string]> = [
    [zh ? '本质' : 'The essence', copy.essence],
    [zh ? '状态好的时候' : 'At your best', copy.atBest],
    [zh ? '压力之下' : 'Under pressure', copy.underPressure],
    [zh ? '在感情里' : 'In love', copy.inLove],
    [zh ? '在工作里' : 'At work', copy.atWork],
    [zh ? '成长的方向' : 'Growth edge', copy.growthEdge],
  ];
  return (
    <AppShell wide>
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,24rem)_1fr]">
        <div className="lg:sticky lg:top-24">
          <DayMasterCard heading={zh ? '日主' : 'Day Master'} locale={locale} stem={dm.stem} />
        </div>
        <article>
          <p className="text-[#1f2a44]/60">
            <Link className="underline-offset-4 hover:underline" href="/day-masters">{zh ? '十种日主' : 'Day Masters'}</Link>
          </p>
          <h1 className="mt-1 font-serif text-4xl font-semibold text-[#1f2a44] sm:text-5xl">
            {zh ? `${copy.title}日主：${copy.image}` : `${copy.title} (${dm.stem} ${dm.pinyin}): ${copy.image}`}
          </h1>
          <p className="mt-4 font-serif text-2xl italic leading-9" style={{ color }}>{copy.tagline}</p>
          <div className="mt-8 space-y-8">
            {sections.map(([title, body]) => (
              <section key={title}>
                <h2 className="font-serif text-2xl font-semibold text-[#1f2a44]">{title}</h2>
                <p className="mt-2 max-w-2xl text-[1.05rem] leading-8 text-[#1f2a44]/80">{body}</p>
              </section>
            ))}
            <section>
              <h2 className="font-serif text-2xl font-semibold text-[#1f2a44]">{zh ? '天生相合的日主' : 'A natural pairing'}</h2>
              <p className="mt-2 max-w-2xl text-[1.05rem] leading-8 text-[#1f2a44]/80">
                {zh
                  ? `${dm.stem}与${partner.stem}构成天干五合。传统上，${copy.title}和${partner.zh.title}（${partner.zh.image}）之间有一种天然的吸引。不过合盘要看整张命盘，不只是日主。`
                  : `${dm.stem} and ${partner.stem} form one of the five classical stem combinations, so ${copy.title} is traditionally drawn to ${partner.en.title}, ${partner.en.image}. A real match looks at the whole chart, not just the Day Master.`}
              </p>
              <Link className="mt-3 inline-block font-medium text-[#c2402f] underline-offset-4 hover:underline" href={`/day-masters/${partner.slug}`}>
                {zh ? `了解${partner.zh.title}` : `Read about ${partner.en.title}`}
              </Link>
            </section>
            <section className="rounded-[1.5rem] bg-[#1f2a44] p-6 text-[#f6f8f2]">
              <p className="font-han text-[#e7c98d]">2027 丁未</p>
              <h2 className="mt-1 font-serif text-2xl font-semibold">{year.headline}</h2>
              <p className="mt-2 leading-7 text-white/80">{year.body}</p>
              <Link className="mt-4 inline-block font-medium text-[#e7c98d] underline-offset-4 hover:underline" href="/2027-fire-goat">
                {zh ? '查看 2027 全部日主运势' : 'The 2027 outlook for every Day Master'}
              </Link>
            </section>
          </div>
          <div className="sheet mt-10 p-6">
            <p className="font-serif text-2xl text-[#1f2a44]">{zh ? '日主只是八字的第一层。' : 'Your Day Master is only the first layer.'}</p>
            <p className="mt-1 text-[#1f2a44]/70">{zh ? '同样的日主，四柱不同，人生也很不同。' : 'Two people with the same Day Master can have very different charts.'}</p>
            <Link className="btn btn-seal mt-4" href="/">{zh ? '算我的命盘' : 'Read my own chart'}</Link>
          </div>
        </article>
      </div>
    </AppShell>
  );
}
