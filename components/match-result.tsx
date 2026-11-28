'use client';

import { ELEMENT_META, type Element } from '@/lib/content/day-masters';

export interface MatchPayload {
  match: {
    a: { name: string; chart: { dayMaster: string; dayMasterElement: Element } };
    b: { name: string; chart: { dayMaster: string; dayMasterElement: Element } };
    score: number;
    dimensions: { spark: number; ease: number; growth: number };
    factors: Array<{ id: string; tone: 'harmony' | 'tension' | 'neutral'; title: string; detail: string; basis: string }>;
  };
  narrative: null | { headline: string; story: string; bestTogether: string; watchFor: string; tryThis: string };
}

function named(text: string, a: string, b: string) {
  return text.replaceAll('Person A', a).replaceAll('Person B', b).replaceAll('A 方', a).replaceAll('B 方', b);
}

export function MatchResult({ data, locale }: { data: MatchPayload; locale: 'en' | 'zh' }) {
  const zh = locale === 'zh';
  const { match, narrative } = data;
  const a = match.a.name;
  const b = match.b.name;
  const ca = ELEMENT_META[match.a.chart.dayMasterElement].color;
  const cb = ELEMENT_META[match.b.chart.dayMasterElement].color;
  const circumference = 2 * Math.PI * 52;
  const dims: Array<[string, number, string]> = [
    [zh ? '火花' : 'Spark', match.dimensions.spark, zh ? '吸引力和新鲜感' : 'attraction and energy'],
    [zh ? '自在' : 'Ease', match.dimensions.ease, zh ? '日常相处的顺畅' : 'how smooth daily life feels'],
    [zh ? '成长' : 'Growth', match.dimensions.growth, zh ? '彼此带来的改变' : 'what you bring out in each other'],
  ];
  return (
    <div className="card-reveal space-y-8">
      <section className="grid items-center gap-6 rounded-[1.75rem] bg-[#1f2a44] p-6 text-[#f6f8f2] sm:grid-cols-[auto_1fr] sm:p-8">
        <div className="relative mx-auto size-36">
          <svg className="size-full -rotate-90" viewBox="0 0 120 120">
            <circle cx="60" cy="60" fill="none" r="52" stroke="rgb(255 255 255 / 12%)" strokeWidth="10" />
            <circle cx="60" cy="60" fill="none" r="52" stroke="#e7c98d" strokeDasharray={`${(match.score / 100) * circumference} ${circumference}`} strokeLinecap="round" strokeWidth="10" />
          </svg>
          <div className="absolute inset-0 grid place-items-center text-center">
            <div>
              <p className="font-serif text-4xl font-semibold">{match.score}</p>
              <p className="text-xs text-white/60">{zh ? '契合度' : 'rhythm score'}</p>
            </div>
          </div>
        </div>
        <div>
          <p className="flex items-center gap-3 text-sm text-white/70">
            <span className="font-han grid size-9 place-items-center rounded-lg text-lg font-bold" style={{ background: ca }}>{match.a.chart.dayMaster}</span>
            {a}
            <span aria-hidden>+</span>
            <span className="font-han grid size-9 place-items-center rounded-lg text-lg font-bold" style={{ background: cb }}>{match.b.chart.dayMaster}</span>
            {b}
          </p>
          <h2 className="mt-3 font-serif text-3xl leading-tight font-semibold">
            {narrative?.headline ? named(narrative.headline, a, b) : zh ? `${a}和${b}的节奏` : `How ${a} and ${b} move together`}
          </h2>
          {narrative?.story ? <p className="mt-3 leading-7 text-white/80">{named(narrative.story, a, b)}</p> : null}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {dims.map(([label, value, hint]) => (
          <div className="sheet p-5" key={label}>
            <div className="flex items-baseline justify-between">
              <p className="font-semibold text-[#1f2a44]">{label}</p>
              <p className="font-serif text-2xl text-[#1f2a44]">{value}</p>
            </div>
            <div className="mt-3 h-2 rounded-full bg-[#1f2a44]/10">
              <div className="h-2 rounded-full bg-[#b08d4a]" style={{ width: `${value}%` }} />
            </div>
            <p className="hint">{hint}</p>
          </div>
        ))}
      </section>

      {narrative ? (
        <section className="grid gap-4 sm:grid-cols-3">
          {[
            [zh ? '在一起最好的时候' : 'Best together', narrative.bestTogether, '#3f6b4b'],
            [zh ? '容易卡住的地方' : 'Watch for', narrative.watchFor, '#c2402f'],
            [zh ? '可以试试' : 'Try this', narrative.tryThis, '#1f2a44'],
          ].map(([title, body, color]) =>
            body ? (
              <div className="border-t-2 pt-3" key={title} style={{ borderColor: color }}>
                <h3 className="font-semibold" style={{ color }}>{title}</h3>
                <p className="mt-1.5 leading-7 text-[#1f2a44]/82">{named(body, a, b)}</p>
              </div>
            ) : null,
          )}
        </section>
      ) : null}

      <section>
        <h3 className="font-serif text-2xl font-semibold text-[#1f2a44]">{zh ? '命盘里看到了什么' : 'What the charts show'}</h3>
        <ul className="mt-4 space-y-3">
          {match.factors.map((factor) => (
            <li className="sheet flex gap-4 p-5" key={factor.id}>
              <span
                aria-hidden
                className={`mt-1 size-3 shrink-0 rounded-full ${factor.tone === 'harmony' ? 'bg-[#3f6b4b]' : factor.tone === 'tension' ? 'bg-[#c2402f]' : 'bg-[#b08d4a]'}`}
              />
              <div>
                <p className="font-semibold text-[#1f2a44]">
                  <span className="sr-only">{factor.tone === 'harmony' ? (zh ? '和谐：' : 'Harmony: ') : factor.tone === 'tension' ? (zh ? '张力：' : 'Tension: ') : ''}</span>
                  {factor.title}
                </p>
                <p className="mt-1 leading-7 text-[#1f2a44]/78">{factor.detail}</p>
                <p className="font-han mt-1 text-xs text-[#1f2a44]/50" lang="zh">{factor.basis}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="hint mt-4">
          {zh
            ? '合盘是一种文化视角，不是给关系下结论。分数高不保证顺利，分数低也不代表不合适。'
            : 'Compatibility is a cultural lens, not a verdict. A high score guarantees nothing, and a low one does not mean you are wrong for each other.'}
        </p>
      </section>
    </div>
  );
}
