'use client';

import { ELEMENT_OF } from '@/components/pillars';
import type { FullBaziChart } from '@/lib/bazi/full';
import { ELEMENT_META } from '@/lib/content/day-masters';

function colorOf(char: string) {
  const element = ELEMENT_OF[char];
  return element ? ELEMENT_META[element].color : '#1f2a44';
}

function Tap({ term, onTerm, children, className = '', label }: { term: string; onTerm: (term: string, where?: string) => void; children: React.ReactNode; className?: string; label?: string }) {
  return (
    <button aria-label={label ?? term} className={`rounded-md px-1 transition-colors hover:bg-[#c2402f]/10 focus-visible:bg-[#c2402f]/10 ${className}`} onClick={() => onTerm(term)} type="button">
      {children}
    </button>
  );
}

/** Professional four-pillar grid. Every term is tappable. */
export function BaziChartGrid({ chart, locale, onTerm }: { chart: FullBaziChart; locale: 'en' | 'zh'; onTerm: (term: string, where?: string) => void }) {
  const zh = locale === 'zh';
  const labels: Record<string, string> = zh
    ? { year: '年柱', month: '月柱', day: '日柱', hour: '时柱' }
    : { year: 'Year', month: 'Month', day: 'Day', hour: 'Hour' };
  const cols = chart.pillars;
  const rowLabel = 'py-2 pr-2 text-left text-[11px] font-semibold leading-4 text-[#1f2a44]/55 align-middle';
  const cell = 'py-2 text-center align-middle';
  return (
    <div className="overflow-hidden rounded-[1.5rem] border border-[#1f2a44]/12 bg-[#f6f8f2]">
      <table className="w-full table-fixed border-collapse">
        <colgroup>
          <col className="w-[3.4rem]" />
          {cols.map((p) => (
            <col key={p.key} />
          ))}
        </colgroup>
        <thead>
          <tr className="border-b border-[#1f2a44]/10 bg-[#1f2a44]/[0.03]">
            <th className="py-2.5 pl-3 text-left text-[11px] font-semibold text-[#1f2a44]/55" scope="col">
              <span className="sr-only">{zh ? '项目' : 'Row'}</span>
            </th>
            {cols.map((p) => (
              <th className={`py-2.5 text-center text-xs font-semibold ${p.key === 'day' ? 'text-[#c2402f]' : 'text-[#1f2a44]/75'}`} key={p.key} scope="col">
                {labels[p.key]}
              </th>
            ))}
            {!chart.timeKnown ? (
              <th className="py-2.5 text-center text-xs font-normal text-[#1f2a44]/40" scope="col">{zh ? '时辰未知' : 'Hour unknown'}</th>
            ) : null}
          </tr>
        </thead>
        <tbody className="[&>tr]:border-b [&>tr]:border-[#1f2a44]/8 [&>tr:last-child]:border-0">
          <tr>
            <th className={`${rowLabel} pl-3`} scope="row">{zh ? '十神' : 'Ten god'}</th>
            {cols.map((p) => (
              <td className={cell} key={p.key}>
                <Tap className="font-han text-[13px] text-[#1f2a44]/85" onTerm={(t) => onTerm(t, `${labels[p.key]}天干`)} term={p.stemGod}>
                  {p.stemGod}
                </Tap>
              </td>
            ))}
            {!chart.timeKnown ? <td /> : null}
          </tr>
          <tr>
            <th className={`${rowLabel} pl-3`} scope="row">{zh ? '天干' : 'Stem'}</th>
            {cols.map((p) => (
              <td className={cell} key={p.key}>
                <Tap className="font-han text-[2rem] leading-tight font-bold" label={`${p.stem} ${p.key === 'day' ? '日主' : '天干'}`} onTerm={(t) => onTerm(t)} term={p.key === 'day' ? '日主' : '天干'}>
                  <span style={{ color: colorOf(p.stem) }}>{p.stem}</span>
                </Tap>
              </td>
            ))}
            {!chart.timeKnown ? <td /> : null}
          </tr>
          <tr>
            <th className={`${rowLabel} pl-3`} scope="row">{zh ? '地支' : 'Branch'}</th>
            {cols.map((p) => (
              <td className={cell} key={p.key}>
                <Tap className="font-han relative text-[2rem] leading-tight font-bold" label={`${p.branch} ${p.voidBranch ? '空亡' : '地支'}`} onTerm={(t) => onTerm(t)} term={p.voidBranch ? '空亡' : '地支'}>
                  <span style={{ color: colorOf(p.branch) }}>{p.branch}</span>
                  {p.voidBranch ? <span className="absolute -top-1 -right-2 rounded bg-[#1f2a44]/70 px-1 text-[10px] leading-4 font-normal text-white">{zh ? '空' : 'void'}</span> : null}
                </Tap>
              </td>
            ))}
            {!chart.timeKnown ? <td /> : null}
          </tr>
          <tr>
            <th className={`${rowLabel} pl-3`} scope="row">{zh ? '藏干' : 'Hidden'}</th>
            {cols.map((p) => (
              <td className={`${cell} space-y-0.5`} key={p.key}>
                {p.hidden.map((h) => (
                  <Tap className="font-han block w-full text-[12px] leading-5" key={h.stem} label={`${h.stem} ${h.god}`} onTerm={(t) => onTerm(t, `${labels[p.key]}藏干 ${h.stem}`)} term={h.god}>
                    <span style={{ color: colorOf(h.stem) }}>{h.stem}</span>
                    <span className="text-[#1f2a44]/60"> {h.god}</span>
                  </Tap>
                ))}
              </td>
            ))}
            {!chart.timeKnown ? <td /> : null}
          </tr>
          <tr>
            <th className={`${rowLabel} pl-3`} scope="row">{zh ? '星运' : 'Stage'}</th>
            {cols.map((p) => (
              <td className={cell} key={p.key}>
                <Tap className="font-han text-[13px] text-[#1f2a44]/80" onTerm={(t) => onTerm(t, `${labels[p.key]}`)} term={p.lifeStage}>
                  {p.lifeStage}
                </Tap>
              </td>
            ))}
            {!chart.timeKnown ? <td /> : null}
          </tr>
          <tr>
            <th className={`${rowLabel} pl-3`} scope="row">{zh ? '纳音' : 'Na Yin'}</th>
            {cols.map((p) => (
              <td className={cell} key={p.key}>
                <Tap className="font-han text-[12px] text-[#1f2a44]/70" label={`纳音 ${p.naYin}`} onTerm={(t) => onTerm(t)} term="纳音">
                  {p.naYin}
                </Tap>
              </td>
            ))}
            {!chart.timeKnown ? <td /> : null}
          </tr>
          <tr>
            <th className={`${rowLabel} pl-3`} scope="row">{zh ? '神煞' : 'Stars'}</th>
            {cols.map((p) => (
              <td className={`${cell} align-top`} key={p.key}>
                <div className="flex flex-col items-center gap-1">
                  {p.shenSha.length ? (
                    p.shenSha.map((s) => (
                      <Tap className="font-han rounded-full border border-[#b08d4a]/50 bg-[#b08d4a]/10 px-1.5 text-[11px] leading-5 text-[#6e5420]" key={s} onTerm={(t) => onTerm(t, `${labels[p.key]}`)} term={s}>
                        {s}
                      </Tap>
                    ))
                  ) : (
                    <span className="text-xs text-[#1f2a44]/30">–</span>
                  )}
                </div>
              </td>
            ))}
            {!chart.timeKnown ? <td /> : null}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
