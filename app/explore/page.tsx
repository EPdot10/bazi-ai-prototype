'use client';

import { ChevronRight } from 'lucide-react';

import { AppShell } from '@/components/app-shell';
import Link from '@/components/link';
import { useLocale } from '@/lib/client/store';

type Module = {
  key: string;
  glyph: string;
  color: string;
  href?: string;
  en: { name: string; desc: string };
  zh: { name: string; desc: string };
  status: 'live' | 'beta' | 'soon';
};

const MODULES: Module[] = [
  { key: 'bazi', glyph: '八', color: '#c2402f', href: '/bazi', status: 'live', en: { name: 'BaZi', desc: 'Full Four Pillars chart: ten gods, symbolic stars, luck pillars, AI reasoning and follow-ups.' }, zh: { name: '八字', desc: '完整四柱排盘：十神、神煞、大运流年，AI 逐条推理，可追问。' } },
  { key: 'love', glyph: '缘', color: '#a0577a', href: '/love', status: 'live', en: { name: 'Love', desc: 'Your love pattern, or a full reading with a partner: spouse palaces, peach blossom, timing.' }, zh: { name: '恋爱关系', desc: '单看自己的感情模式，或和对方合盘：夫妻宫、桃花、红鸾、感情时机。' } },
  { key: 'liuyao', glyph: '卦', color: '#1f2a44', href: '/liuyao', status: 'live', en: { name: 'Six Yao', desc: 'Toss three coins six times for one specific question. Full Na Jia chart, step-by-step reading.' }, zh: { name: '六爻', desc: '一事一占，三枚铜钱摇六次。纳甲排盘，取用神逐步解卦。' } },
  { key: 'ziwei', glyph: '紫', color: '#5b4a8a', href: '/ziwei', status: 'live', en: { name: 'Zi Wei Dou Shu', desc: 'Twelve palaces, stars and transformations, cross-checked with your BaZi.' }, zh: { name: '紫微斗数', desc: '十二宫、星曜、四化，与八字互相印证。' } },
  { key: 'zodiac', glyph: '肖', color: '#a0762f', href: '/zodiac', status: 'live', en: { name: 'Chinese zodiac', desc: 'Your animal and element, the four animals in your chart, best and clashing signs, Tai Sui years.' }, zh: { name: '生肖', desc: '属相与五行、命盘里的四个生肖、相合相冲、流年太岁。' } },
  { key: 'find', glyph: '寻', color: '#3f6b4b', href: '/find', status: 'live', en: { name: 'Find a lost item', desc: 'Xiao Liu Ren timing method with practical search suggestions.' }, zh: { name: '寻物', desc: '小六壬起课，结合找寻方向给出建议。' } },
];

export default function ExplorePage() {
  const [locale] = useLocale();
  const zh = locale === 'zh';
  return (
    <AppShell wide>
      <h1 className="font-serif text-4xl font-semibold text-[#1f2a44]">{zh ? '测算' : 'Readings'}</h1>
      <p className="mt-2 max-w-2xl text-[#1f2a44]/70">
        {zh ? '每个板块都基于同一份档案。做得越多，AI 回答你的问题时能参考的就越多。' : 'Every reading uses the same profile. The more you explore, the more the guide can draw on when it answers.'}
      </p>
      <Link className="mt-6 flex items-center gap-4 rounded-[1.75rem] bg-[#1f2a44] p-5 text-[#f6f8f2]" href="/synthesis">
        <span className="font-han grid size-14 shrink-0 place-items-center rounded-2xl bg-[#b08d4a] text-3xl font-bold" lang="zh">综</span>
        <span className="min-w-0 flex-1">
          <span className="block font-serif text-xl font-semibold">{zh ? '综合分析：多方印证' : 'Synthesis: where the systems agree'}</span>
          <span className="mt-1 block text-sm leading-6 text-white/70">{zh ? '把八字、紫微、生肖和你做过的解读、打分放在一起，找出几个体系都指向的结论。' : 'Puts BaZi, Zi Wei, zodiac and your saved readings and ratings side by side to find what several systems agree on.'}</span>
        </span>
        <ChevronRight aria-hidden className="size-5 shrink-0 text-white/50" />
      </Link>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {MODULES.map((m) => {
          const inner = (
            <>
              <span className="font-han grid size-14 shrink-0 place-items-center rounded-2xl text-3xl font-bold text-[#f6f8f2]" lang="zh" style={{ background: m.color }}>
                {m.glyph}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="font-serif text-xl font-semibold text-[#1f2a44]">{m[locale].name}</span>
                  {m.status !== 'live' ? (
                    <span className={`rounded-full px-2 py-0.5 text-[11px] ${m.status === 'soon' ? 'bg-[#1f2a44]/8 text-[#1f2a44]/60' : 'bg-[#b08d4a]/15 text-[#6e5420]'}`}>
                      {m.status === 'soon' ? (zh ? '即将上线' : 'Soon') : zh ? '测试版' : 'Beta'}
                    </span>
                  ) : null}
                </span>
                <span className="mt-1 block text-sm leading-6 text-[#1f2a44]/70">{m[locale].desc}</span>
              </span>
              {m.href ? <ChevronRight aria-hidden className="size-5 shrink-0 text-[#1f2a44]/40" /> : null}
            </>
          );
          return (
            <li key={m.key}>
              {m.href ? (
                <Link className="sheet flex h-full items-start gap-4 p-5 transition-colors hover:border-[#1f2a44]/30" href={m.href}>
                  {inner}
                </Link>
              ) : (
                <div aria-disabled className="sheet flex h-full items-start gap-4 p-5 opacity-70">
                  {inner}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <section className="mt-12 grid gap-4 sm:grid-cols-3">
        <Link className="sheet p-5 hover:border-[#1f2a44]/30" href="/today">
          <p className="font-semibold text-[#1f2a44]">{zh ? '今日运势' : 'Today'}</p>
          <p className="mt-1 text-sm text-[#1f2a44]/65">{zh ? '今天的日柱与你的日主、黄历宜忌' : 'Today’s pillar meets your Day Master, plus the almanac'}</p>
        </Link>
        <Link className="sheet p-5 hover:border-[#1f2a44]/30" href="/day-masters">
          <p className="font-semibold text-[#1f2a44]">{zh ? '十种日主' : 'The ten Day Masters'}</p>
          <p className="mt-1 text-sm text-[#1f2a44]/65">{zh ? '甲木到癸水，各自的性格原型' : 'Jia Wood to Gui Water, ten archetypes'}</p>
        </Link>
        <Link className="sheet p-5 hover:border-[#1f2a44]/30" href="/2027-fire-goat">
          <p className="font-semibold text-[#1f2a44]">{zh ? '2027 火羊年' : '2027 Fire Goat'}</p>
          <p className="mt-1 text-sm text-[#1f2a44]/65">{zh ? '流年对每种日主的影响' : 'What the year means for each Day Master'}</p>
        </Link>
      </section>
    </AppShell>
  );
}
