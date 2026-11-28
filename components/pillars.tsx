import { ELEMENT_META, type Element } from '@/lib/content/day-masters';

export const ELEMENT_OF: Record<string, Element> = {
  甲: 'wood', 乙: 'wood', 寅: 'wood', 卯: 'wood', 丙: 'fire', 丁: 'fire', 巳: 'fire', 午: 'fire',
  戊: 'earth', 己: 'earth', 辰: 'earth', 戌: 'earth', 丑: 'earth', 未: 'earth',
  庚: 'metal', 辛: 'metal', 申: 'metal', 酉: 'metal', 壬: 'water', 癸: 'water', 亥: 'water', 子: 'water',
};

export function Pillars({ pillars, locale }: { pillars: { year: string; month: string; day: string; hour?: string }; locale: 'en' | 'zh' }) {
  const zh = locale === 'zh';
  const columns: Array<[string, string | undefined, string]> = [
    [zh ? '时柱' : 'Hour', pillars.hour, zh ? '晚年 · 子女 · 内心' : 'Inner life, later years'],
    [zh ? '日柱' : 'Day', pillars.day, zh ? '你自己 · 伴侣' : 'You and your partner'],
    [zh ? '月柱' : 'Month', pillars.month, zh ? '事业 · 父母' : 'Work and parents'],
    [zh ? '年柱' : 'Year', pillars.year, zh ? '家族 · 根源' : 'Roots and family'],
  ];
  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-3">
      {columns.map(([label, pillar, meaning]) => (
        <div className={`rounded-2xl border p-3 text-center sm:p-4 ${label === (zh ? '日柱' : 'Day') ? 'border-[#c2402f]/50 bg-[#c2402f]/5' : 'border-[#1f2a44]/12 bg-[#f6f8f2]'}`} key={label}>
          <p className="text-xs font-semibold text-[#1f2a44]/70">{label}</p>
          {pillar ? (
            <div className="font-han mt-2 text-4xl leading-tight font-bold sm:text-5xl" lang="zh">
              <span className="block" style={{ color: ELEMENT_META[ELEMENT_OF[pillar[0]]].color }}>{pillar[0]}</span>
              <span className="block" style={{ color: ELEMENT_META[ELEMENT_OF[pillar[1]]].color }}>{pillar[1]}</span>
            </div>
          ) : (
            <div className="mt-2 grid h-[6.2rem] place-items-center text-sm text-[#1f2a44]/45 sm:h-[7.5rem]">{zh ? '时辰未知' : 'Hour unknown'}</div>
          )}
          <p className="mt-2 hidden text-[11px] leading-4 text-[#1f2a44]/55 sm:block">{meaning}</p>
        </div>
      ))}
    </div>
  );
}
