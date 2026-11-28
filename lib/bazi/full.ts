import { Solar } from 'lunar-javascript';

import { adjustedSolar, calculateBaziChart, stemElements } from '@/lib/bazi/calculate';
import type { BirthProfile } from '@/lib/bazi/types';

type PillarKey = 'year' | 'month' | 'day' | 'hour';

export interface FullPillar {
  key: PillarKey;
  ganZhi: string;
  stem: string;
  branch: string;
  /** Ten god of the stem relative to the Day Master ("日主" for the day stem). */
  stemGod: string;
  hidden: Array<{ stem: string; god: string }>;
  naYin: string;
  /** Twelve life stages (十二长生) of the Day Master on this branch. */
  lifeStage: string;
  shenSha: string[];
  voidBranch: boolean;
}

export interface LuckPillar {
  ganZhi: string;
  stemGod: string;
  branchGod: string;
  startAge: number;
  startYear: number;
  endYear: number;
  current: boolean;
}

export interface FullBaziChart {
  dayMaster: string;
  dayMasterElement: string;
  pillars: FullPillar[];
  elementBalance: Record<string, number>;
  seasonalStrength: string;
  voidBranches: string;
  mingGong: string;
  taiYuan: string;
  luck: null | {
    startDescription: { years: number; months: number; days: number };
    pillars: LuckPillar[];
  };
  years: Array<{ year: number; ganZhi: string; stemGod: string; branchGod: string; age: number }>;
  timeKnown: boolean;
  solarAdjustmentMinutes: number;
}

/* -------- 神煞 rules (common Zi Ping conventions) -------- */

const TIAN_YI: Record<string, string> = { 甲: '丑未', 戊: '丑未', 庚: '丑未', 乙: '子申', 己: '子申', 丙: '亥酉', 丁: '亥酉', 辛: '寅午', 壬: '卯巳', 癸: '卯巳' };
const WEN_CHANG: Record<string, string> = { 甲: '巳', 乙: '午', 丙: '申', 丁: '酉', 戊: '申', 己: '酉', 庚: '亥', 辛: '子', 壬: '寅', 癸: '卯' };
const LU_SHEN: Record<string, string> = { 甲: '寅', 乙: '卯', 丙: '巳', 丁: '午', 戊: '巳', 己: '午', 庚: '申', 辛: '酉', 壬: '亥', 癸: '子' };
const YANG_REN: Record<string, string> = { 甲: '卯', 丙: '午', 戊: '午', 庚: '酉', 壬: '子' };
const TRINE: Record<string, string> = { 申: 'water', 子: 'water', 辰: 'water', 寅: 'fire', 午: 'fire', 戌: 'fire', 巳: 'metal', 酉: 'metal', 丑: 'metal', 亥: 'wood', 卯: 'wood', 未: 'wood' };
const TAO_HUA: Record<string, string> = { water: '酉', fire: '卯', metal: '午', wood: '子' };
const YI_MA: Record<string, string> = { water: '寅', fire: '申', metal: '亥', wood: '巳' };
const HUA_GAI: Record<string, string> = { water: '辰', fire: '戌', metal: '丑', wood: '未' };
const TIAN_DE: Record<string, string> = { 寅: '丁', 卯: '申', 辰: '壬', 巳: '辛', 午: '亥', 未: '甲', 申: '癸', 酉: '寅', 戌: '丙', 亥: '乙', 子: '巳', 丑: '庚' };
const YUE_DE: Record<string, string> = { fire: '丙', water: '壬', wood: '甲', metal: '庚' };
const HONG_LUAN: Record<string, string> = { 子: '卯', 丑: '寅', 寅: '丑', 卯: '子', 辰: '亥', 巳: '戌', 午: '酉', 未: '申', 申: '未', 酉: '午', 戌: '巳', 亥: '辰' };
const CLASH: Record<string, string> = { 子: '午', 午: '子', 丑: '未', 未: '丑', 寅: '申', 申: '寅', 卯: '酉', 酉: '卯', 辰: '戌', 戌: '辰', 巳: '亥', 亥: '巳' };

function shenShaFor(
  pillar: { key: PillarKey; stem: string; branch: string },
  ctx: { dayStem: string; yearStem: string; yearBranch: string; dayBranch: string; monthBranch: string },
) {
  const out: string[] = [];
  const { stem, branch, key } = pillar;
  if ((TIAN_YI[ctx.dayStem] ?? '').includes(branch) || (TIAN_YI[ctx.yearStem] ?? '').includes(branch)) out.push('天乙贵人');
  const tianDe = TIAN_DE[ctx.monthBranch];
  if (tianDe && (tianDe === stem || tianDe === branch)) out.push('天德贵人');
  const yueDe = YUE_DE[TRINE[ctx.monthBranch]];
  if (yueDe && yueDe === stem) out.push('月德贵人');
  if (WEN_CHANG[ctx.dayStem] === branch) out.push('文昌');
  if (LU_SHEN[ctx.dayStem] === branch) out.push('禄神');
  if (YANG_REN[ctx.dayStem] === branch) out.push('羊刃');
  for (const base of [ctx.yearBranch, ctx.dayBranch]) {
    const group = TRINE[base];
    if (TAO_HUA[group] === branch && !out.includes('桃花')) out.push('桃花');
    if (YI_MA[group] === branch && !out.includes('驿马')) out.push('驿马');
    if (HUA_GAI[group] === branch && !out.includes('华盖')) out.push('华盖');
  }
  if (key !== 'year') {
    if (HONG_LUAN[ctx.yearBranch] === branch) out.push('红鸾');
    if (CLASH[HONG_LUAN[ctx.yearBranch]] === branch) out.push('天喜');
  }
  return out;
}

/* -------- ten god helper (no extra library work) -------- */

const YANG = new Set(['甲', '丙', '戊', '庚', '壬']);
const GEN: Record<string, string> = { wood: 'fire', fire: 'earth', earth: 'metal', metal: 'water', water: 'wood' };
const CTRL: Record<string, string> = { wood: 'earth', fire: 'metal', earth: 'water', metal: 'wood', water: 'fire' };
const BRANCH_MAIN: Record<string, string> = { 子: '癸', 丑: '己', 寅: '甲', 卯: '乙', 辰: '戊', 巳: '丙', 午: '丁', 未: '己', 申: '庚', 酉: '辛', 戌: '戊', 亥: '壬' };

export function godOf(dayMaster: string, stem: string) {
  const a = stemElements[dayMaster];
  const b = stemElements[stem];
  const same = YANG.has(dayMaster) === YANG.has(stem);
  if (a === b) return same ? '比肩' : '劫财';
  if (GEN[a] === b) return same ? '食神' : '伤官';
  if (CTRL[a] === b) return same ? '偏财' : '正财';
  if (CTRL[b] === a) return same ? '七杀' : '正官';
  return same ? '偏印' : '正印';
}

export function calculateFullBazi(profile: BirthProfile, gender?: 'male' | 'female' | 'undisclosed'): FullBaziChart {
  const base = calculateBaziChart(profile);
  const { solar, adjustmentMinutes } = adjustedSolar(profile);
  const lunar = solar.getLunar();
  const ec = lunar.getEightChar();
  const timeKnown = profile.birthTimeConfidence !== 'unknown';
  const dayStem = ec.getDayGan();

  const raw: Array<{ key: PillarKey; ganZhi: string; naYin: string; dishi: string; hide: string[] }> = [
    { key: 'year', ganZhi: ec.getYear(), naYin: ec.getYearNaYin(), dishi: ec.getYearDiShi(), hide: ec.getYearHideGan() },
    { key: 'month', ganZhi: ec.getMonth(), naYin: ec.getMonthNaYin(), dishi: ec.getMonthDiShi(), hide: ec.getMonthHideGan() },
    { key: 'day', ganZhi: ec.getDay(), naYin: ec.getDayNaYin(), dishi: ec.getDayDiShi(), hide: ec.getDayHideGan() },
  ];
  if (timeKnown) {
    raw.push({ key: 'hour', ganZhi: ec.getTime(), naYin: ec.getTimeNaYin(), dishi: ec.getTimeDiShi(), hide: ec.getTimeHideGan() });
  }
  const ctx = {
    dayStem,
    yearStem: raw[0].ganZhi[0],
    yearBranch: raw[0].ganZhi[1],
    monthBranch: raw[1].ganZhi[1],
    dayBranch: raw[2].ganZhi[1],
  };
  const voidBranches = ec.getDayXunKong();

  const pillars: FullPillar[] = raw.map((p) => ({
    key: p.key,
    ganZhi: p.ganZhi,
    stem: p.ganZhi[0],
    branch: p.ganZhi[1],
    stemGod: p.key === 'day' ? '日主' : godOf(dayStem, p.ganZhi[0]),
    hidden: p.hide.map((stem) => ({ stem, god: godOf(dayStem, stem) })),
    naYin: p.naYin,
    lifeStage: p.dishi,
    shenSha: shenShaFor({ key: p.key, stem: p.ganZhi[0], branch: p.ganZhi[1] }, ctx),
    voidBranch: p.key !== 'day' && voidBranches.includes(p.ganZhi[1]),
  }));

  const nowYear = new Date().getFullYear();
  const birthYear = Number(profile.birthDate.slice(0, 4));
  let luck: FullBaziChart['luck'] = null;
  if (gender === 'male' || gender === 'female') {
    const yun = ec.getYun(gender === 'male' ? 1 : 0);
    const list = yun.getDaYun().filter((d) => d.getGanZhi());
    luck = {
      startDescription: { years: yun.getStartYear(), months: yun.getStartMonth(), days: yun.getStartDay() },
      pillars: list.slice(0, 9).map((d) => ({
        ganZhi: d.getGanZhi(),
        stemGod: godOf(dayStem, d.getGanZhi()[0]),
        branchGod: godOf(dayStem, BRANCH_MAIN[d.getGanZhi()[1]]),
        startAge: d.getStartAge(),
        startYear: d.getStartYear(),
        endYear: d.getEndYear(),
        current: d.getStartYear() <= nowYear && nowYear <= d.getEndYear(),
      })),
    };
  }

  const years = Array.from({ length: 6 }, (_, i) => {
    const year = nowYear + i;
    // Mid-year date avoids the Li Chun boundary when naming the year pillar.
    const gz = (Solar.fromYmd(year, 6, 1).getLunar().getYearInGanZhiByLiChun() as string);
    return { year, ganZhi: gz, stemGod: godOf(dayStem, gz[0]), branchGod: godOf(dayStem, BRANCH_MAIN[gz[1]]), age: year - birthYear };
  });

  return {
    dayMaster: dayStem,
    dayMasterElement: base.dayMasterElement,
    pillars,
    elementBalance: base.elementBalance,
    seasonalStrength: base.seasonalStrength,
    voidBranches,
    mingGong: ec.getMingGong(),
    taiYuan: ec.getTaiYuan(),
    luck,
    years,
    timeKnown,
    solarAdjustmentMinutes: adjustmentMinutes,
  };
}

