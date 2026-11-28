'use client';

import Link from '@/components/link';
import { useState } from 'react';

import { AppShell } from '@/components/app-shell';
import { CardActions, DayMasterCard, ElementBar } from '@/components/day-master-card';
import { Pillars } from '@/components/pillars';
import { ProfileForm } from '@/components/profile-form';
import { useChart, useLocale, useProfiles } from '@/lib/client/store';
import { DAY_MASTERS, ELEMENT_META } from '@/lib/content/day-masters';

export default function MePage() {
  const [locale] = useLocale();
  const zh = locale === 'zh';
  const { self, save } = useProfiles();
  const { chart, error } = useChart(self);
  const [editing, setEditing] = useState(false);

  if (!self || editing) {
    return (
      <AppShell>
        <h1 className="font-serif text-4xl font-semibold text-[#1f2a44]">
          {self ? (zh ? '修改我的资料' : 'Edit my details') : zh ? '先建立你的命盘' : 'Start with your own chart'}
        </h1>
        <p className="mt-3 text-[#1f2a44]/70">
          {zh ? '这些资料默认只保存在这台设备上。登录后可以在不同设备间同步。' : 'These details stay on this device. Sign in if you want them on your other devices too.'}
        </p>
        <div className="sheet mt-8 p-6">
          <ProfileForm
            fixedRelation="self"
            initial={self ?? undefined}
            locale={locale}
            onSubmit={(profile) => {
              save({ ...profile, relation: 'self' });
              setEditing(false);
            }}
            submitLabel={zh ? '保存' : 'Save my chart'}
          />
        </div>
      </AppShell>
    );
  }

  const dm = chart ? DAY_MASTERS.find((item) => item.stem === chart.dayMaster) : null;
  const copy = dm?.[locale];
  const strength =
    chart?.seasonalStrength === 'supported'
      ? zh ? '得令（日主在出生季节里较有力量）' : 'Well supported by your birth season'
      : chart?.seasonalStrength === 'challenged'
        ? zh ? '失令（出生季节对日主较有挑战）' : 'Working against your birth season'
        : zh ? '中和' : 'Fairly balanced for your birth season';

  return (
    <AppShell wide>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[#1f2a44]/60">{zh ? '我的命盘' : 'My chart'}</p>
          <h1 className="font-serif text-4xl font-semibold text-[#1f2a44] sm:text-5xl">{self.name}</h1>
          <p className="mt-1 text-sm text-[#1f2a44]/60">
            {self.birthDate}
            {self.birthTime ? `, ${self.birthTime}` : ''} · {self.place.label}
          </p>
        </div>
        <button className="btn btn-ghost" onClick={() => setEditing(true)} type="button">
          {zh ? '修改资料' : 'Edit details'}
        </button>
      </div>

      {error ? <p className="mt-6 rounded-xl bg-[#c2402f]/10 p-4 text-[#8f2b1f]">{error}</p> : null}
      {!chart ? <div className="mt-10 h-96 animate-pulse rounded-[1.75rem] bg-[#1f2a44]/8" /> : null}

      {chart && dm && copy ? (
        <>
          <section className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,24rem)_1fr]">
            <div className="space-y-4">
              <DayMasterCard balance={chart.elementBalance} locale={locale} name={self.name} stem={chart.dayMaster} />
              <CardActions balance={chart.elementBalance} locale={locale} name={self.name} stem={chart.dayMaster} />
            </div>
            <div className="space-y-8">
              <div className="rounded-[1.75rem] bg-[#1f2a44] p-6 text-[#f6f8f2] sm:p-8">
                <h2 className="font-serif text-2xl font-semibold sm:text-3xl">
                  {zh ? '完整的人生详解' : 'Your full life reading'}
                </h2>
                <p className="mt-2 max-w-lg leading-7 text-white/75">
                  {zh
                    ? '性格、事业、感情、时机和未来五年。先从几个过去的年份开始，你来判断准不准。大约需要一到两分钟生成。'
                    : 'Character, work, love, timing and the next five years. It opens with a few past years for you to score. Takes a minute or two to write.'}
                </p>
                <a className="btn btn-seal mt-5" href={`/reading?profile=${encodeURIComponent(self.id)}&fresh=1&lang=${locale}`}>
                  {zh ? '开始人生详解' : 'Start my life reading'}
                </a>
              </div>

              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#1f2a44]">{zh ? '四柱' : 'The four pillars'}</h2>
                <p className="mt-1 mb-4 text-sm text-[#1f2a44]/65">
                  {zh ? '每一柱上面是天干，下面是地支；颜色代表五行。按传统由右往左读。' : 'Each pillar has a heavenly stem above an earthly branch, coloured by element. Traditionally read from right to left.'}
                </p>
                <Pillars locale={locale} pillars={chart.pillars} />
              </div>

              <div className="sheet p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-semibold text-[#1f2a44]">{zh ? '五行分布' : 'Element balance'}</h2>
                  <p className="text-sm text-[#1f2a44]/65">{strength}</p>
                </div>
                <div className="mt-4">
                  <ElementBar balance={chart.elementBalance} locale={locale} />
                </div>
                <p className="hint mt-3">
                  {zh ? '只计算看得见的天干地支，藏干不计。某个五行是 0 不代表完全没有。' : 'Counts visible stems and branches only. A zero does not mean the element is absent altogether.'}
                </p>
              </div>
            </div>
          </section>

          <section className="mt-14 grid gap-x-10 gap-y-8 border-t border-[#1f2a44]/10 pt-10 md:grid-cols-2">
            {[
              [zh ? '在感情里' : 'In love', copy.inLove],
              [zh ? '在工作里' : 'At work', copy.atWork],
              [zh ? '状态好的时候' : 'At your best', copy.atBest],
              [zh ? '成长的方向' : 'Your growth edge', copy.growthEdge],
            ].map(([title, body]) => (
              <div key={title}>
                <h3 className="font-serif text-2xl font-semibold" style={{ color: ELEMENT_META[dm.element].color }}>{title}</h3>
                <p className="mt-2 leading-7 text-[#1f2a44]/78">{body}</p>
              </div>
            ))}
          </section>

          <section className="mt-12 flex flex-wrap gap-3">
            <Link className="btn btn-ink" href="/today">{zh ? '看今日简报' : 'See my day'}</Link>
            <Link className="btn btn-ghost" href="/ask">{zh ? '问一个问题' : 'Ask a question'}</Link>
            <Link className="btn btn-ghost" href={`/day-masters/${dm.slug}`}>{zh ? `关于${copy.title}` : `More about ${copy.title}`}</Link>
          </section>
        </>
      ) : null}
    </AppShell>
  );
}
