'use client';

import Link from '@/components/link';
import { useRef, useState } from 'react';

import { AppShell } from '@/components/app-shell';
import { InkMountains, Seal, StemRing, YearSeal } from '@/components/art';
import { CardActions, DayMasterCard } from '@/components/day-master-card';
import { ProfileForm } from '@/components/profile-form';
import { fetchChart, todayIso, useChart, useLocale, useProfiles, useRecords, useSession } from '@/lib/client/store';
import { ChevronRight, MessageCircle } from 'lucide-react';
import { useEffect } from 'react';
import { DAY_MASTERS, ELEMENT_META } from '@/lib/content/day-masters';
import type { ChartSummary, Profile } from '@/lib/profile';

export default function HomePage() {
  const { self } = useProfiles();
  return self ? <Dashboard /> : <Landing />;
}

function Landing() {
  const [locale] = useLocale();
  const zh = locale === 'zh';
  const { self, save } = useProfiles();
  const [result, setResult] = useState<{ profile: Profile; chart: ChartSummary } | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  async function reveal(profile: Profile) {
    const chart = await fetchChart(profile);
    setResult({ profile, chart });
    requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }

  function keep() {
    if (!result) return;
    save({ ...result.profile, relation: 'self', id: self?.id ?? result.profile.id });
    window.location.assign('/bazi');
  }

  return (
    <AppShell wide>
      {/* Hero */}
      <section className="grid items-center gap-10 pb-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        <div>
          <h1 className="font-serif text-[clamp(2.6rem,6vw,4.6rem)] leading-[1.02] font-semibold tracking-[-0.015em] text-[#1f2a44]">
            {zh ? '你的八字命盘，用白话讲清楚。' : 'Your Chinese birth chart, explained in plain words.'}
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-[#1f2a44]/75">
            {zh
              ? '三十秒找到你的日主。再看看八字怎样描述你的节奏、关系和接下来的一年——先让你核对过去，再谈未来。'
              : 'Find your Day Master in thirty seconds. Then see what BaZi says about your rhythm, your relationships and the year ahead, checked against your past before it talks about your future.'}
          </p>
          <div className="sheet mt-8 max-w-xl p-5 sm:p-6">
            {self && !result ? (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-[#1f2a44]/80">
                  {zh ? `欢迎回来，${self.name}。` : `Welcome back, ${self.name}.`}
                </p>
                <div className="flex gap-2">
                  <Link className="btn btn-seal" href="/today">
                    {zh ? '看今日' : 'See today'}
                  </Link>
                  <Link className="btn btn-ghost" href="/me">
                    {zh ? '我的命盘' : 'My chart'}
                  </Link>
                </div>
              </div>
            ) : (
              <ProfileForm
                askName={false}
                compact
                fixedRelation="self"
                locale={locale}
                onSubmit={reveal}
                submitLabel={zh ? '找到我的日主' : 'Find my Day Master'}
              />
            )}
          </div>
          <p className="mt-3 text-sm text-[#1f2a44]/55">
            {zh ? '免费，无需注册。资料只保存在你的设备上。' : 'Free, no sign-up. Your details stay on this device.'}
          </p>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[520px]">
          <StemRing className="absolute inset-0 h-full w-full" highlight={result?.chart.dayMaster} />
          <div className="absolute inset-[22%] overflow-hidden rounded-full bg-[#f6f8f2]">
            <InkMountains className="h-full w-full" />
          </div>
        </div>
      </section>

      {/* Result */}
      {result ? (
        <section className="scroll-mt-24 py-10" ref={resultRef}>
          <div className="card-reveal grid items-start gap-8 lg:grid-cols-[minmax(0,26rem)_1fr]">
            <DayMasterCard balance={result.chart.elementBalance} locale={locale} stem={result.chart.dayMaster} />
            <DayMasterSummary chart={result.chart} locale={locale} onKeep={keep} />
          </div>
        </section>
      ) : null}

      {/* Ten Day Masters strip */}
      <section className="py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <h2 className="font-serif text-3xl font-semibold text-[#1f2a44] sm:text-4xl">
              {zh ? '十种日主，十种性格原型' : 'Ten Day Masters, ten ways of being'}
            </h2>
            <p className="mt-3 text-[#1f2a44]/70">
              {zh
                ? '日主是你出生那天的天干，是八字里「你自己」的位置。它不是星座，却同样好用来认识自己。'
                : 'Your Day Master is the heavenly stem of the day you were born, the part of the chart that stands for you. Think of it as an Eastern cousin of a personality type.'}
            </p>
          </div>
          <Link className="btn btn-ghost" href="/day-masters">
            {zh ? '全部了解' : 'Meet all ten'}
          </Link>
        </div>
        <ul className="no-scrollbar mt-8 -mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-5 sm:overflow-visible sm:px-0">
          {DAY_MASTERS.map((dm) => (
            <li className="w-36 shrink-0 snap-start sm:w-auto" key={dm.stem}>
              <Link
                className="group block rounded-2xl p-4 text-[#f6f8f2] transition-transform hover:-translate-y-0.5"
                href={`/day-masters/${dm.slug}`}
                style={{ background: ELEMENT_META[dm.element].color }}
              >
                <span className="font-han block text-6xl leading-none font-bold" lang="zh">
                  {dm.stem}
                </span>
                <span className="mt-3 block font-serif text-lg font-semibold">{dm[locale].image}</span>
                <span className="block text-xs text-white/75">{dm[locale].title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* What you can do */}
      <section className="grid gap-10 border-t border-[#1f2a44]/10 py-14 lg:grid-cols-[0.8fr_1.2fr]">
        <h2 className="font-serif text-3xl font-semibold text-[#1f2a44] sm:text-4xl">
          {zh ? '一张命盘，四种用法' : 'One chart, four ways to use it'}
        </h2>
        <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {[
            {
              title: zh ? '今日' : 'Today',
              body: zh ? '每天的日柱和你的日主怎样相处：今天适合推进什么、要留意什么，还有传统黄历宜忌。' : 'How each day’s pillar meets your Day Master: what to push, what to watch, and the traditional almanac’s picks.',
              href: '/today',
            },
            {
              title: zh ? '人生详解' : 'Life reading',
              body: zh ? '性格、事业、感情和未来五年。先列出几个过去的时间窗口让你打分，再讲未来。' : 'Character, work, love and the next five years. It starts with a few past windows for you to score, so you can judge it for yourself.',
              href: '/me',
            },
            {
              title: zh ? '问一问' : 'Ask',
              body: zh ? '用自己的话问问题，AI 会基于你（或你和 TA）的命盘回答；也可以用六爻起一卦问具体的事。' : 'Ask in your own words and get an answer grounded in your chart, or in two charts at once. Or cast a Six Yao hexagram for one specific question.',
              href: '/ask',
            },
            {
              title: zh ? '合盘' : 'Match',
              body: zh ? '恋人、朋友、父母、同事都可以合。发个链接给对方，让 TA 自己填生日。' : 'Partners, friends, parents, colleagues. Send a link and let the other person enter their own birthday.',
              href: '/match',
            },
          ].map((item) => (
            <div key={item.title}>
              <dt className="font-serif text-2xl font-semibold text-[#1f2a44]">
                <Link className="underline-offset-4 hover:underline" href={item.href}>
                  {item.title}
                </Link>
              </dt>
              <dd className="mt-2 leading-7 text-[#1f2a44]/72">{item.body}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Check the past first */}
      <section className="grid items-center gap-10 border-t border-[#1f2a44]/10 py-14 lg:grid-cols-2">
        <div>
          <h2 className="font-serif text-3xl font-semibold text-[#1f2a44] sm:text-4xl">
            {zh ? '先核对过去，再相信未来' : 'Check the past before you trust the future'}
          </h2>
          <p className="mt-4 leading-8 text-[#1f2a44]/75">
            {zh
              ? '大多数算命只告诉你「会发生什么」，你没法验证。MING 会先从你的命盘里挑出几个过去的年份，每个只写一件具体、可以核对的事。对上了、部分对上、没对上，由你来判断。'
              : 'Most readings only tell you what will happen, which you can never check. MING first picks a few past years from your chart and names one specific, checkable thing for each. You decide whether it matched.'}
          </p>
        </div>
        <figure className="sheet p-6">
          <p className="text-sm text-[#1f2a44]/55">{zh ? '示例' : 'Example'}</p>
          <p className="mt-2 font-serif text-2xl font-semibold text-[#1f2a44]">2019 · {zh ? '约 27 岁' : 'around 27'}</p>
          <p className="mt-2 leading-7 text-[#1f2a44]/80">
            {zh ? '你可能接手了一项原本不属于你的职责，并因此调整了日常安排。' : 'You may have taken over a responsibility that was not originally yours, and rearranged your routine around it.'}
          </p>
          <div className="mt-5 flex flex-wrap gap-2" aria-hidden>
            {[zh ? '对上了' : 'Matched', zh ? '部分' : 'Partly', zh ? '没对上' : 'Missed', zh ? '无法判断' : 'Can’t say'].map((label, index) => (
              <span className={`rounded-full border px-3.5 py-1.5 text-sm ${index === 0 ? 'border-[#3f6b4b] bg-[#3f6b4b] text-white' : 'border-[#1f2a44]/20 text-[#1f2a44]/70'}`} key={label}>
                {label}
              </span>
            ))}
          </div>
        </figure>
      </section>

      {/* 2027 */}
      <section className="my-6 grid items-center gap-8 overflow-hidden rounded-[2rem] bg-[#1f2a44] p-8 text-[#f6f8f2] sm:p-12 lg:grid-cols-[1fr_auto]">
        <div className="max-w-xl">
          <p className="font-han text-lg text-[#e7c98d]">丁未 · 2027</p>
          <h2 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
            {zh ? '火羊年要来了' : 'The Fire Goat year begins 6 February 2027'}
          </h2>
          <p className="mt-4 leading-7 text-white/75">
            {zh
              ? '2027 年农历新年是 2 月 6 日。同一个流年，对十种日主的意义完全不同。看看它对你意味着什么。'
              : 'The same year lands differently on each of the ten Day Masters. See what Ding Wei, the Fire Goat, means for yours.'}
          </p>
          <Link className="btn btn-seal mt-6" href="/2027-fire-goat">
            {zh ? '看 2027 运势' : 'Read the 2027 outlook'}
          </Link>
        </div>
        <YearSeal branch="未" className="mx-auto w-44 sm:w-52" stem="丁" />
      </section>

      {/* Honest by design */}
      <section className="grid gap-10 py-14 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="flex items-start gap-4">
          <Seal char="诚" size={52} />
          <h2 className="font-serif text-3xl font-semibold text-[#1f2a44] sm:text-4xl">
            {zh ? '我们的几条规矩' : 'A few promises'}
          </h2>
        </div>
        <ul className="grid gap-5 sm:grid-cols-2">
          {(zh
            ? [
                ['不吓唬人', '不会说「不化解就出事」，也不卖化解。'],
                ['不按分钟收费', '没有连麦计时、没有虚拟币。'],
                ['不替你做决定', '涉及健康、法律、投资和安全，我们只做一般反思，并建议你找专业人士。'],
                ['你的数据归你', '不登录就只存在你的设备上；随时可以一键删除账户和所有资料。'],
              ]
            : [
                ['No fear tactics', 'We never say something bad will happen unless you pay. There is nothing to “fix”.'],
                ['No per-minute fees', 'No timed calls, no coins, no tokens.'],
                ['No decisions made for you', 'For health, legal, money or safety questions, we offer general reflection and point you to a professional.'],
                ['Your data is yours', 'Without an account it never leaves your device. Delete your account and every chart in one step.'],
              ]
          ).map(([title, body]) => (
            <li key={title}>
              <p className="font-semibold text-[#1f2a44]">{title}</p>
              <p className="mt-1 leading-7 text-[#1f2a44]/70">{body}</p>
            </li>
          ))}
        </ul>
      </section>
    </AppShell>
  );
}

function DayMasterSummary({ chart, locale, onKeep }: { chart: ChartSummary; locale: 'en' | 'zh'; onKeep: () => void }) {
  const dm = DAY_MASTERS.find((item) => item.stem === chart.dayMaster);
  if (!dm) return null;
  const copy = dm[locale];
  const zh = locale === 'zh';
  return (
    <div>
      <h2 className="font-serif text-3xl font-semibold text-[#1f2a44] sm:text-4xl">
        {zh ? `你是${copy.title}，${copy.image}。` : `You are ${copy.title}: ${copy.image}.`}
      </h2>
      <div className="prose-ming mt-4 max-w-xl text-[1.05rem] text-[#1f2a44]/80">
        <p>{copy.essence}</p>
        <p>
          <span className="font-semibold text-[#1f2a44]">{zh ? '状态好的时候：' : 'At your best: '}</span>
          {copy.atBest}
        </p>
        <p>
          <span className="font-semibold text-[#1f2a44]">{zh ? '压力之下：' : 'Under pressure: '}</span>
          {copy.underPressure}
        </p>
      </div>
      <p className="mt-5 text-sm text-[#1f2a44]/60">
        {zh ? '四柱：' : 'Your four pillars: '}
        <span className="font-han text-base text-[#1f2a44]" lang="zh">
          {[chart.pillars.year, chart.pillars.month, chart.pillars.day, chart.pillars.hour].filter(Boolean).join('  ')}
        </span>
      </p>
      <div className="mt-6">
        <CardActions balance={chart.elementBalance} locale={locale} stem={chart.dayMaster} />
      </div>
      <div className="mt-8 rounded-2xl border border-[#c2402f]/30 bg-[#c2402f]/6 p-5">
        <p className="font-semibold text-[#1f2a44]">{zh ? '这只是开始' : 'This is only the first layer'}</p>
        <p className="mt-1 text-[#1f2a44]/75">
          {zh ? '保存后可以看完整八字排盘（十神、神煞、大运）、AI 逐条推理和追问。' : 'Save it to see the full chart (ten gods, symbolic stars, luck pillars), an AI reading that shows its working, and follow-up questions.'}
        </p>
        <button className="btn btn-seal mt-4" onClick={onKeep} type="button">
          {zh ? '保存并查看完整八字' : 'Save and open my full chart'}
        </button>
      </div>
    </div>
  );
}

interface TodayBrief {
  almanac: { dayPillar: string; good: string[]; avoid: string[]; dayElement: 'wood' | 'fire' | 'earth' | 'metal' | 'water' };
  personal: null | { theme: string; focus: string; watch: string; tenGod: string };
}

function Dashboard() {
  const [locale] = useLocale();
  const zh = locale === 'zh';
  const { self } = useProfiles();
  const { chart } = useChart(self);
  const records = useRecords();
  const session = useSession();
  const [today, setToday] = useState<TodayBrief | null>(null);

  useEffect(() => {
    if (!chart) return;
    let cancelled = false;
    fetch('/api/today', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: todayIso(), dayMaster: chart.dayMaster, dayBranch: chart.pillars.day[1], locale }),
    })
      .then((r) => r.json() as Promise<{ today?: TodayBrief }>)
      .then((b) => !cancelled && b.today && setToday(b.today))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [chart, locale]);

  if (!self) return null;
  const baziRecord = records.find((r) => r.module === 'bazi' && r.profileId === self.id);
  const lastThread = records
    .flatMap((r) => r.threads.filter((t) => t.messages.length).map((t) => ({ r, t })))
    .sort((a, b) => b.t.updatedAt - a.t.updatedAt)[0];
  const dateLabel = new Intl.DateTimeFormat(zh ? 'zh-CN' : 'en-AU', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());

  return (
    <AppShell wide>
      <p className="text-[#1f2a44]/60">{dateLabel}</p>
      <h1 className="mt-1 font-serif text-4xl font-semibold text-[#1f2a44] sm:text-5xl">
        {zh ? `你好，${session.user?.username ?? self.name}` : `Hello, ${session.user?.username ?? self.name}`}
      </h1>

      <section className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <Link className="group relative overflow-hidden rounded-[1.75rem] bg-[#1f2a44] p-6 text-[#f6f8f2]" href="/today">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm text-[#e7c98d]">{zh ? '今日' : 'Today'}</p>
              <p className="mt-1 font-serif text-3xl leading-tight font-semibold">{today?.personal?.theme ?? (zh ? '今日运势' : 'Your day')}</p>
              {today?.personal ? <p className="mt-3 leading-7 text-white/80">{today.personal.focus}</p> : <div className="mt-3 h-12 animate-pulse rounded-lg bg-white/10" />}
              {today ? (
                <p className="mt-3 text-sm text-white/60">
                  <span className="font-han">宜</span> {today.almanac.good.slice(0, 3).join(zh ? '、' : ', ') || '—'}
                  <span className="font-han ml-3">忌</span> {today.almanac.avoid.slice(0, 3).join(zh ? '、' : ', ') || '—'}
                </p>
              ) : null}
            </div>
            {today ? (
              <span className="font-han grid size-20 shrink-0 place-items-center rounded-2xl text-3xl leading-9 font-bold" style={{ background: ELEMENT_META[today.almanac.dayElement].color }}>
                <span className="text-center">{today.almanac.dayPillar[0]}<br />{today.almanac.dayPillar[1]}</span>
              </span>
            ) : null}
          </div>
          <span className="mt-4 inline-flex items-center gap-1 text-sm text-[#e7c98d]">{zh ? '查看完整今日' : 'See the full day'}<ChevronRight aria-hidden className="size-4" /></span>
        </Link>

        {lastThread ? (
          <Link className="sheet flex flex-col justify-between p-6 hover:border-[#1f2a44]/30" href={lastThread.r.module === 'bazi' ? `/bazi?p=${encodeURIComponent(lastThread.r.profileId ?? '')}` : `/ask?r=${lastThread.r.id}`}>
            <div>
              <p className="flex items-center gap-2 text-sm text-[#c2402f]"><MessageCircle aria-hidden className="size-4" />{zh ? '继续上次的追问' : 'Continue where you left off'}</p>
              <p className="mt-2 font-serif text-xl font-semibold text-[#1f2a44]">{lastThread.t.anchor.label}</p>
              <p className="mt-1 line-clamp-2 text-sm text-[#1f2a44]/65">{lastThread.t.messages.filter((m) => m.role === 'user').slice(-1)[0]?.text}</p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-[#1f2a44]">{zh ? '打开' : 'Open'}<ChevronRight aria-hidden className="size-4" /></span>
          </Link>
        ) : (
          <Link className="sheet flex flex-col justify-between p-6 hover:border-[#1f2a44]/30" href="/bazi">
            <div>
              <p className="text-sm text-[#c2402f]">{zh ? '下一步' : 'Next step'}</p>
              <p className="mt-2 font-serif text-xl font-semibold text-[#1f2a44]">
                {baziRecord?.bazi?.reading ? (zh ? '就你的八字解读追问一个问题' : 'Ask a follow-up on your reading') : zh ? '生成你的八字解读' : 'Write your BaZi reading'}
              </p>
              <p className="mt-1 text-sm text-[#1f2a44]/65">{zh ? '完整排盘、十神神煞可点、AI 逐条推理。' : 'Full chart, tappable terms, reasoning you can check.'}</p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-[#1f2a44]">{zh ? '去八字' : 'Open BaZi'}<ChevronRight aria-hidden className="size-4" /></span>
          </Link>
        )}
      </section>

      <section className="mt-10">
        <div className="flex items-baseline justify-between">
          <h2 className="font-serif text-2xl font-semibold text-[#1f2a44]">{zh ? '测算' : 'Readings'}</h2>
          <Link className="text-sm text-[#1f2a44]/65 hover:text-[#1f2a44]" href="/explore">{zh ? '全部' : 'All'}</Link>
        </div>
        <ul className="no-scrollbar -mx-5 mt-3 flex gap-3 overflow-x-auto px-5 pb-1 sm:mx-0 sm:grid sm:grid-cols-6 sm:px-0">
          {[
            { g: '八', c: '#c2402f', en: 'BaZi', zh: '八字', href: '/bazi' },
            { g: '缘', c: '#a0577a', en: 'Love', zh: '恋爱', href: '/match' },
            { g: '卦', c: '#1f2a44', en: 'Six Yao', zh: '六爻', href: '/question' },
            { g: '紫', c: '#5b4a8a', en: 'Zi Wei', zh: '紫微', href: '/explore' },
            { g: '肖', c: '#a0762f', en: 'Zodiac', zh: '生肖', href: '/explore' },
            { g: '寻', c: '#3f6b4b', en: 'Find', zh: '寻物', href: '/explore' },
          ].map((m) => (
            <li className="shrink-0" key={m.g}>
              <Link className="flex w-20 flex-col items-center gap-2 sm:w-auto" href={m.href}>
                <span className="font-han grid size-16 place-items-center rounded-2xl text-3xl font-bold text-[#f6f8f2]" style={{ background: m.c }}>{m.g}</span>
                <span className="text-sm text-[#1f2a44]/80">{zh ? m.zh : m.en}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {chart ? (
        <section className="mt-10 grid items-start gap-6 lg:grid-cols-[minmax(0,20rem)_1fr]">
          <DayMasterCard compact locale={locale} name={self.name} stem={chart.dayMaster} />
          <div className="sheet p-6">
            <p className="text-sm text-[#1f2a44]/60">{zh ? '你的四柱' : 'Your four pillars'}</p>
            <p className="font-han mt-1 text-3xl tracking-wider text-[#1f2a44]" lang="zh">
              {[chart.pillars.year, chart.pillars.month, chart.pillars.day, chart.pillars.hour].filter(Boolean).join(' ')}
            </p>
            <p className="mt-3 leading-7 text-[#1f2a44]/75">
              {zh ? '在八字板块里，每个字都能点开看意思，AI 会把结论和依据一条条摆出来。' : 'In the BaZi module every character can be tapped, and the AI lays out each conclusion with its evidence.'}
            </p>
            <Link className="btn btn-seal mt-5" href="/bazi">{zh ? '打开完整八字' : 'Open my full chart'}</Link>
          </div>
        </section>
      ) : null}
    </AppShell>
  );
}
