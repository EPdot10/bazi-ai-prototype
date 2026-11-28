'use client';

import Link from '@/components/link';
import { useEffect, useState } from 'react';

import { AppShell } from '@/components/app-shell';
import { useChart, useLocale, useProfiles } from '@/lib/client/store';
import { DAY_MASTERS, ELEMENT_META, type Element } from '@/lib/content/day-masters';

interface TodayResult {
  almanac: {
    dayPillar: string;
    lunarDate: string;
    yearPillar: string;
    monthPillar: string;
    solarTerm: { current: string; currentDate: string; next: string; nextDate: string };
    good: string[];
    avoid: string[];
    dayElement: Element;
  };
  personal: null | {
    tenGod: string;
    key: string;
    energy: 'boost' | 'steady' | 'spend';
    theme: string;
    focus: string;
    watch: string;
    branchNote: string | null;
  };
}

const SOLAR_TERMS_EN: Record<string, string> = {
  立春: 'Start of Spring', 雨水: 'Rain Water', 惊蛰: 'Awakening of Insects', 春分: 'Spring Equinox', 清明: 'Clear and Bright',
  谷雨: 'Grain Rain', 立夏: 'Start of Summer', 小满: 'Grain Buds', 芒种: 'Grain in Ear', 夏至: 'Summer Solstice',
  小暑: 'Minor Heat', 大暑: 'Major Heat', 立秋: 'Start of Autumn', 处暑: 'End of Heat', 白露: 'White Dew',
  秋分: 'Autumn Equinox', 寒露: 'Cold Dew', 霜降: 'Frost Descent', 立冬: 'Start of Winter', 小雪: 'Minor Snow',
  大雪: 'Major Snow', 冬至: 'Winter Solstice', 小寒: 'Minor Cold', 大寒: 'Major Cold',
  DONG_ZHI: 'Winter Solstice', XIAO_HAN: 'Minor Cold', DA_HAN: 'Major Cold', LI_CHUN: 'Start of Spring',
};

function isoPlus(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}

async function loadDay(date: string, dayMaster: string | undefined, dayBranch: string | undefined, locale: string) {
  const response = await fetch('/api/today', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ date, dayMaster, dayBranch, locale }),
  });
  const body = (await response.json()) as { today?: TodayResult };
  if (!body.today) throw new Error('Could not load the day.');
  return body.today;
}

export default function TodayPage() {
  const [locale] = useLocale();
  const zh = locale === 'zh';
  const { self } = useProfiles();
  const { chart } = useChart(self);
  const [days, setDays] = useState<Array<{ date: string; today: TodayResult }>>([]);
  const [error, setError] = useState('');
  const dayMaster = chart?.dayMaster;
  const dayBranch = chart?.pillars.day[1];

  useEffect(() => {
    if (self && !chart) return;
    let cancelled = false;
    const dates = Array.from({ length: 7 }, (_, i) => isoPlus(i));
    Promise.all(dates.map((date) => loadDay(date, dayMaster, dayBranch, locale).then((today) => ({ date, today }))))
      .then((list) => !cancelled && setDays(list))
      .catch(() => !cancelled && setError(zh ? '今日内容暂时载入失败。' : 'Today could not load. Refresh to try again.'));
    return () => {
      cancelled = true;
    };
  }, [self, chart, dayMaster, dayBranch, locale, zh]);

  const today = days[0]?.today;
  const dm = dayMaster ? DAY_MASTERS.find((item) => item.stem === dayMaster) : null;
  const dateLabel = new Intl.DateTimeFormat(zh ? 'zh-CN' : 'en-AU', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  const termName = (name: string) => (zh ? name : (SOLAR_TERMS_EN[name] ?? name));
  const energyCopy = {
    boost: zh ? '今天的五行在帮你：精力较足' : 'The day’s element feeds yours: more energy to spend',
    steady: zh ? '今天的五行与你平衡相处' : 'A balanced day for your element',
    spend: zh ? '今天你的能量往外流：多休息' : 'Your energy flows outward today: pace yourself',
  };

  return (
    <AppShell>
      <p className="text-[#1f2a44]/60">{dateLabel}</p>
      {error ? <p className="mt-6 rounded-xl bg-[#c2402f]/10 p-4 text-[#8f2b1f]">{error}</p> : null}
      {!today ? <div className="mt-6 h-72 animate-pulse rounded-[1.75rem] bg-[#1f2a44]/8" /> : null}

      {today ? (
        <>
          <section className="mt-3 grid items-center gap-6 sm:grid-cols-[1fr_auto]">
            <div>
              <h1 className="font-serif text-4xl leading-tight font-semibold text-[#1f2a44] sm:text-5xl">
                {today.personal ? today.personal.theme : zh ? '今日黄历' : 'Today in the almanac'}
              </h1>
              {today.personal ? (
                <p className="mt-2 text-[#1f2a44]/65">{energyCopy[today.personal.energy]}</p>
              ) : null}
            </div>
            <div
              className="font-han grid size-28 place-items-center rounded-[1.75rem] text-5xl leading-none font-bold text-[#f6f8f2] sm:size-32"
              lang="zh"
              style={{ background: ELEMENT_META[today.almanac.dayElement].color }}
            >
              <span className="text-center">
                {today.almanac.dayPillar[0]}
                <br />
                {today.almanac.dayPillar[1]}
              </span>
            </div>
          </section>

          {today.personal ? (
            <section className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="sheet p-6">
                <h2 className="font-semibold text-[#3f6b4b]">{zh ? '今天适合' : 'Lean into'}</h2>
                <p className="mt-2 leading-7 text-[#1f2a44]/85">{today.personal.focus}</p>
              </div>
              <div className="sheet p-6">
                <h2 className="font-semibold text-[#c2402f]">{zh ? '留意' : 'Watch for'}</h2>
                <p className="mt-2 leading-7 text-[#1f2a44]/85">{today.personal.watch}</p>
              </div>
              {today.personal.branchNote ? (
                <p className="rounded-2xl border border-[#b08d4a]/45 bg-[#b08d4a]/8 p-5 leading-7 text-[#1f2a44]/85 sm:col-span-2">{today.personal.branchNote}</p>
              ) : null}
              <p className="text-sm text-[#1f2a44]/55 sm:col-span-2">
                {zh
                  ? `依据：今日日干 ${today.almanac.dayPillar[0]} 对你的日主 ${dayMaster} 是「${today.personal.tenGod}」。`
                  : `Why: today’s stem ${today.almanac.dayPillar[0]} is the “${today.personal.tenGod}” (ten-god) of your ${dm?.en.title ?? ''} Day Master.`}
              </p>
            </section>
          ) : (
            <section className="sheet mt-8 p-6">
              <p className="text-[#1f2a44]/80">
                {zh ? '添加你的出生资料，今日简报就会变成你专属的版本。' : 'Add your birth details and this page becomes a daily brief written for your chart.'}
              </p>
              <Link className="btn btn-seal mt-4" href="/me">
                {zh ? '建立我的命盘' : 'Create my chart'}
              </Link>
            </section>
          )}

          <section className="mt-10 grid gap-6 border-t border-[#1f2a44]/10 pt-8 sm:grid-cols-2">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#1f2a44]">{zh ? '黄历' : 'Almanac'}</h2>
              <p className="mt-1 text-sm text-[#1f2a44]/60">
                {zh ? `农历${today.almanac.lunarDate} · ${today.almanac.yearPillar}年 ${today.almanac.monthPillar}月` : `Lunar ${today.almanac.lunarDate} · ${today.almanac.yearPillar} year, ${today.almanac.monthPillar} month`}
              </p>
              <dl className="mt-4 space-y-3">
                <div className="flex gap-3">
                  <dt className="font-han grid size-8 shrink-0 place-items-center rounded-lg bg-[#3f6b4b] text-white">宜</dt>
                  <dd className="pt-1 text-[#1f2a44]/85">{today.almanac.good.length ? today.almanac.good.join(zh ? '、' : ', ') : zh ? '平常日' : 'An ordinary day'}</dd>
                </div>
                <div className="flex gap-3">
                  <dt className="font-han grid size-8 shrink-0 place-items-center rounded-lg bg-[#c2402f] text-white">忌</dt>
                  <dd className="pt-1 text-[#1f2a44]/85">{today.almanac.avoid.length ? today.almanac.avoid.join(zh ? '、' : ', ') : zh ? '无特别禁忌' : 'Nothing in particular'}</dd>
                </div>
              </dl>
              <p className="hint mt-3">{zh ? '传统黄历，供文化参考。' : 'From the traditional almanac, shared as culture rather than rules.'}</p>
            </div>
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#1f2a44]">{zh ? '节气' : 'Solar term'}</h2>
              <p className="mt-3 text-[#1f2a44]/85">
                <span className="font-han text-xl" lang="zh">{today.almanac.solarTerm.current}</span>
                {zh ? '' : ` · ${termName(today.almanac.solarTerm.current)}`}
                <span className="text-sm text-[#1f2a44]/55"> {zh ? '始于' : 'since'} {today.almanac.solarTerm.currentDate}</span>
              </p>
              <p className="mt-2 text-sm text-[#1f2a44]/65">
                {zh ? '下一个节气：' : 'Next: '}
                <span className="font-han" lang="zh">{today.almanac.solarTerm.next}</span>
                {zh ? '' : ` ${termName(today.almanac.solarTerm.next)}`} · {today.almanac.solarTerm.nextDate}
              </p>
              <p className="hint mt-3">
                {zh ? '二十四节气按太阳位置划分，八字的月份就是按节气来算的。' : 'The 24 solar terms follow the sun. BaZi months change on these dates, not on the 1st.'}
              </p>
            </div>
          </section>

          {today.personal ? (
            <section className="mt-10 border-t border-[#1f2a44]/10 pt-8">
              <h2 className="font-serif text-2xl font-semibold text-[#1f2a44]">{zh ? '未来六天' : 'The week ahead'}</h2>
              <ol className="mt-4 divide-y divide-[#1f2a44]/10">
                {days.slice(1).map(({ date, today: day }) => (
                  <li className="flex items-center gap-4 py-3" key={date}>
                    <span className="w-24 shrink-0 text-sm text-[#1f2a44]/60">
                      {new Intl.DateTimeFormat(zh ? 'zh-CN' : 'en-AU', { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(`${date}T12:00:00`))}
                    </span>
                    <span className="font-han w-10 text-lg" lang="zh" style={{ color: ELEMENT_META[day.almanac.dayElement].color }}>{day.almanac.dayPillar}</span>
                    <span className="text-[#1f2a44]/85">{day.personal?.theme}</span>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}
        </>
      ) : null}
    </AppShell>
  );
}
