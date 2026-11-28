// Server-calculated, name-free facts for every module, plus the reading spec for each.
import type { FullBaziChart } from '@/lib/bazi/full';
import { liuyaoCast, xiaoLiuRen } from '@/lib/divination';
import { computeMatch } from '@/lib/match';
import type { Profile } from '@/lib/profile';
import { toBirthProfile } from '@/lib/profile';
import type { ModuleInput } from '@/lib/records';
import { baziFacts, fullChartFor } from '@/lib/server/bazi-context';
import { animalOf, branchRelations, RELATION_META, STEM_ELEMENT, taiSui, TAI_SUI_META, yearGanZhi } from '@/lib/zodiac';
import { calculateZiweiFull } from '@/lib/ziwei/full';

export type ReadingModule = 'zodiac' | 'ziwei' | 'love' | 'liuyao' | 'find' | 'synthesis';
export const READING_MODULES: ReadingModule[] = ['zodiac', 'ziwei', 'love', 'liuyao', 'find', 'synthesis'];

const person = (p: Profile) => (p.relation === 'self' ? 'the user' : `the user's ${p.relation}`);

/* ---------- Zodiac ---------- */

const PILLAR_ROLE: Record<string, string> = {
  year: 'outer animal (birth year: how the world sees you)',
  month: 'inner animal (month: family, inner drives)',
  day: 'true-self animal (day: the self and close partnership)',
  hour: 'secret animal (hour: private self, later life)',
};

export function zodiacFacts(profile: Profile, chart: FullBaziChart = fullChartFor(profile)) {
  const yearBranch = chart.pillars[0].branch;
  const animal = animalOf(yearBranch);
  const thisYear = new Date().getUTCFullYear();
  return {
    person: person(profile),
    birthYearPillar: chart.pillars[0].ganZhi,
    animal: `${animal.zh.name} (${animal.en.name})`,
    yearElement: STEM_ELEMENT[chart.pillars[0].stem],
    animalFixedElement: animal.fixedElement,
    yinYang: animal.yinYang,
    note: Number(profile.birthDate.slice(5, 7)) <= 2 ? 'Born in Jan/Feb: the zodiac year changes at Li Chun (about 4 Feb), already applied.' : '',
    fourAnimals: chart.pillars.map((p) => `${PILLAR_ROLE[p.key]}: ${animalOf(p.branch).zh.name}/${animalOf(p.branch).en.name} (${p.branch})`),
    years: [thisYear, thisYear + 1, thisYear + 2].map((y) => {
      const gz = yearGanZhi(y);
      return `${y} ${gz} ${animalOf(gz[1]).en.name}: ${taiSui(yearBranch, gz[1]).map((k) => TAI_SUI_META[k].zh).join('、')}`;
    }),
    bestMatches: Array.from(new Set(['liuhe', 'sanhe'].flatMap((kind) => chartRelations(yearBranch, kind)))),
    challengingMatches: Array.from(new Set(['chong', 'xing', 'hai'].flatMap((kind) => chartRelations(yearBranch, kind)))),
    dayMaster: `${chart.dayMaster} (${chart.dayMasterElement})`,
  };
}

function chartRelations(branch: string, kind: string) {
  const all = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  return all
    .filter((b) => b !== branch && branchRelations(branch, b).includes(kind as never))
    .map((b) => `${animalOf(b).en.name}(${RELATION_META[kind as keyof typeof RELATION_META].zh})`);
}

/* ---------- Zi Wei ---------- */

export function ziweiChartFor(profile: Profile) {
  const gender = profile.gender === 'male' || profile.gender === 'female' ? profile.gender : null;
  if (!gender) return null;
  return calculateZiweiFull(toBirthProfile(profile), gender);
}

/* ---------- Love ---------- */

const TAO_HUA: Record<string, string> = { 申: '酉', 子: '酉', 辰: '酉', 寅: '卯', 午: '卯', 戌: '卯', 巳: '午', 酉: '午', 丑: '午', 亥: '子', 卯: '子', 未: '子' };
const HONG_LUAN: Record<string, string> = { 子: '卯', 丑: '寅', 寅: '丑', 卯: '子', 辰: '亥', 巳: '戌', 午: '酉', 未: '申', 申: '未', 酉: '午', 戌: '巳', 亥: '辰' };
const CLASH: Record<string, string> = { 子: '午', 午: '子', 丑: '未', 未: '丑', 寅: '申', 申: '寅', 卯: '酉', 酉: '卯', 辰: '戌', 戌: '辰', 巳: '亥', 亥: '巳' };

export function loveProfile(profile: Profile, chart: FullBaziChart = fullChartFor(profile)) {
  const year = chart.pillars[0].branch;
  const day = chart.pillars.find((p) => p.key === 'day')!;
  const peach = TAO_HUA[day.branch];
  const hongLuan = HONG_LUAN[year];
  const tianXi = CLASH[hongLuan];
  const gods = chart.pillars.flatMap((p) => [
    ...(p.key === 'day' ? [] : [{ god: p.stemGod, where: `${p.key} stem` }]),
    ...p.hidden.map((h) => ({ god: h.god, where: `${p.key} branch (hidden)` })),
  ]);
  const wealth = gods.filter((g) => g.god === '正财' || g.god === '偏财');
  const officer = gods.filter((g) => g.god === '正官' || g.god === '七杀');
  const peachInChart = chart.pillars.filter((p) => p.branch === peach).map((p) => p.key);
  const thisYear = new Date().getUTCFullYear();
  const triggers = Array.from({ length: 4 }, (_, i) => thisYear + i).flatMap((y) => {
    const b = yearGanZhi(y)[1];
    const tags = [b === hongLuan ? '红鸾' : '', b === tianXi ? '天喜' : '', b === peach ? '桃花' : '', b === CLASH[day.branch] ? '冲夫妻宫' : '', branchRelations(b, day.branch).includes('liuhe') ? '合夫妻宫' : ''].filter(Boolean);
    return tags.length ? [`${y} ${yearGanZhi(y)}: ${tags.join('、')}`] : [];
  });
  return {
    dayMaster: chart.dayMaster,
    spousePalace: `${day.branch} (day branch, hidden ${day.hidden.map((h) => `${h.stem}${h.god}`).join(' ')}, life stage ${day.lifeStage})`,
    spousePalaceBranch: day.branch,
    traditionalWealthStars: wealth.map((g) => `${g.god}@${g.where}`),
    traditionalOfficerStars: officer.map((g) => `${g.god}@${g.where}`),
    starsNote: 'Traditional texts read 财星 as the partner in a man’s chart and 官杀 in a woman’s. Do not assume gender roles or orientation; describe both as relationship styles.',
    peachBlossomBranch: peach,
    peachBlossomInChart: peachInChart,
    hongLuan,
    tianXi,
    romanceStarsInChart: chart.pillars.flatMap((p) => p.shenSha.filter((s) => ['桃花', '红鸾', '天喜'].includes(s)).map((s) => `${s}@${p.key}`)),
    comingTriggers: triggers,
    zodiac: animalOf(year).en.name,
  };
}

export function loveFacts(a: Profile, b: Profile | null, relationship = 'romantic') {
  const ca = fullChartFor(a);
  const self = { who: person(a), bazi: baziFacts(a), love: loveProfile(a, ca), ziweiSpousePalace: spousePalace(a) };
  if (!b) return { mode: 'solo', relationship, personA: self };
  const cb = fullChartFor(b);
  const match = computeMatch(
    { name: 'A', pillars: pillarMap(ca), dayMaster: ca.dayMaster, elementBalance: ca.elementBalance as never },
    { name: 'B', pillars: pillarMap(cb), dayMaster: cb.dayMaster, elementBalance: cb.elementBalance as never },
    'en',
  );
  const la = loveProfile(a, ca);
  const lb = loveProfile(b, cb);
  return {
    mode: 'pair',
    relationship,
    personA: self,
    personB: { who: person(b), bazi: baziFacts(b), love: lb, ziweiSpousePalace: spousePalace(b) },
    between: {
      dayMasters: `${ca.dayMaster} & ${cb.dayMaster}`,
      spousePalaces: `${la.spousePalaceBranch} & ${lb.spousePalaceBranch}: ${branchRelations(la.spousePalaceBranch, lb.spousePalaceBranch).map((k) => RELATION_META[k].zh).join('、')}`,
      zodiac: `${ca.pillars[0].branch} & ${cb.pillars[0].branch}: ${branchRelations(ca.pillars[0].branch, cb.pillars[0].branch).map((k) => RELATION_META[k].zh).join('、')}`,
      aPeachIsBsDayBranch: la.peachBlossomBranch === lb.spousePalaceBranch,
      bPeachIsAsDayBranch: lb.peachBlossomBranch === la.spousePalaceBranch,
      factors: match.factors.map((f) => `${f.tone}: ${f.basis}`),
      scores: { overall: match.score, ...match.dimensions },
    },
  };
}

function pillarMap(chart: FullBaziChart) {
  const get = (k: string) => chart.pillars.find((p) => p.key === k)?.ganZhi;
  return { year: get('year')!, month: get('month')!, day: get('day')!, hour: get('hour') };
}

function spousePalace(p: Profile) {
  try {
    const z = ziweiChartFor(p);
    const palace = z?.palaces.find((x) => x.name === '夫妻');
    if (!palace) return 'not calculated (gender not given)';
    const stars = [...palace.major, ...palace.minor].map((s) => `${s.name}${s.brightness ? `(${s.brightness})` : ''}${s.mutagen ? `[${s.mutagen}]` : ''}`);
    return `${palace.stem}${palace.branch}: ${stars.join(' ') || '无主星'}${z?.timeKnown ? '' : ' (birth time unknown: unreliable)'}`;
  } catch {
    return 'not available';
  }
}

/** Deterministic summary for the love page (no AI). */
export function loveChart(a: Profile, b: Profile | null) {
  const ca = fullChartFor(a);
  const la = loveProfile(a, ca);
  if (!b) return { a: la, b: null, match: null };
  const cb = fullChartFor(b);
  const lb = loveProfile(b, cb);
  const match = computeMatch(
    { name: a.name, pillars: pillarMap(ca), dayMaster: ca.dayMaster, elementBalance: ca.elementBalance as never },
    { name: b.name, pillars: pillarMap(cb), dayMaster: cb.dayMaster, elementBalance: cb.elementBalance as never },
    'zh',
  );
  return {
    a: la,
    b: lb,
    match: {
      score: match.score,
      dimensions: match.dimensions,
      factors: match.factors,
      spousePalaces: branchRelations(la.spousePalaceBranch, lb.spousePalaceBranch),
      zodiac: branchRelations(ca.pillars[0].branch, cb.pillars[0].branch),
      years: [ca.pillars[0].branch, cb.pillars[0].branch],
    },
  };
}

/* ---------- Six Yao and Xiao Liu Ren ---------- */

export function liuyaoInputValid(input: ModuleInput) {
  return Array.isArray(input.throws) && input.throws.length === 6 && input.throws.every((t) => [6, 7, 8, 9].includes(t)) && typeof input.castAt === 'string' && typeof input.timeZone === 'string';
}

export function liuyaoFacts(input: ModuleInput) {
  const cast = liuyaoCast(input.throws!, input.castAt!, input.timeZone!);
  const line = (y: (typeof cast.original.yao)[number], changed?: (typeof cast.original.yao)[number]) =>
    `${y.position}爻 ${y.yang ? '阳' : '阴'} ${y.spirit ?? ''} ${y.kin} ${y.stem}${y.branch}(${y.element})${y.isShi ? ' 世' : ''}${y.isYing ? ' 应' : ''}${y.isMoving ? ` 动→变 ${changed?.kin ?? ''}${changed?.stem ?? ''}${changed?.branch ?? ''}` : ''}${cast.calendar.xunKong.includes(y.branch) ? ' 旬空' : ''}`;
  return {
    question: (input.question ?? '').slice(0, 300),
    category: input.category ?? 'other',
    castTime: cast.calendar.local,
    yearPillar: cast.calendar.yearGanZhi,
    monthBuild: `${cast.calendar.monthGanZhi} (月建 ${cast.calendar.monthBranch})`,
    dayPillar: cast.calendar.dayGanZhi,
    voidBranches: cast.calendar.xunKong,
    primary: `${cast.original.name} (第${cast.original.number}卦), ${cast.original.palace}宫 ${cast.original.palaceElement}, ${cast.original.sequence}`,
    changed: cast.changed ? `${cast.changed.name} (第${cast.changed.number}卦)` : 'none (no moving lines)',
    movingLines: cast.movingLines,
    linesTopToBottom: [...cast.original.yao].reverse().map((y) => line(y, cast.changed?.yao[y.position - 1])),
    hiddenCandidates: cast.original.hiddenKinCandidates.map((h) => `${h.kin} ${h.stem}${h.branch} under line ${h.position}`),
  };
}

export function findInputValid(input: ModuleInput) {
  return typeof input.castAt === 'string' && typeof input.timeZone === 'string' && typeof input.item === 'string' && input.item.trim().length > 0;
}

export function findFacts(input: ModuleInput) {
  const r = xiaoLiuRen(input.castAt!, input.timeZone!);
  return {
    item: (input.item ?? '').slice(0, 80),
    lastSeen: (input.lostWhere ?? '').slice(0, 120),
    lostWhen: (input.lostWhen ?? '').slice(0, 60),
    notes: (input.notes ?? '').slice(0, 300),
    castTime: r.calendar.local,
    lunarDate: `${r.calendar.lunarDate}, ${r.calendar.hourBranch}时`,
    countingPath: r.steps.map((s) => `${s.stage} ${s.count} → ${s.palace}`),
    result: `${r.result.key}: element ${r.result.element}, direction ${r.result.direction.zh}, spirit ${r.result.spirit}`,
    traditionalVerse: r.result.zh,
  };
}

/* ---------- Specs ---------- */

export interface ModuleSpec {
  role: string;
  sections: Array<{ id: string; brief: string }>;
  extra: string;
}

export const MODULE_SPECS: Record<ReadingModule, ModuleSpec> = {
  zodiac: {
    role: 'a Chinese zodiac guide writing for curious people, many of them new to Chinese astrology. Warm, vivid, specific, never generic horoscope filler.',
    sections: [
      { id: 'nature', brief: 'nature: the birth animal and year element, then how the four animals (outer, inner, true self, secret) add nuance' },
      { id: 'love', brief: 'love: relationship style, best matches and challenging matches from the facts, why' },
      { id: 'work', brief: 'work: strengths at work and environments that suit them' },
      { id: 'thisYear', brief: 'thisYear: the current year’s Tai Sui relation and what to do about it' },
      { id: 'nextYear', brief: 'nextYear: next year’s Tai Sui relation' },
      { id: 'advice', brief: 'advice: three practical habits that play to this animal' },
    ],
    extra: 'Basis lines quote the animal, element or relation (e.g. "年支 戌（狗）与 2026 丙午 午 相合"). Zodiac is a light, popular layer: say that the full BaZi chart is more precise when relevant.',
  },
  ziwei: {
    role: 'a Zi Wei Dou Shu practitioner who explains clearly to beginners and cross-checks with BaZi when memory or BaZi facts allow.',
    sections: [
      { id: 'pattern', brief: 'pattern: Life Palace stars, Body Palace and the overall shape of the chart (三方四正: the life palace with its opposite and trine palaces)' },
      { id: 'character', brief: 'character' },
      { id: 'career', brief: 'career: 官禄 palace' },
      { id: 'wealth', brief: 'wealth: 财帛 palace and 化禄/化忌 placement' },
      { id: 'love', brief: 'love: 夫妻 palace' },
      { id: 'decade', brief: 'decade: current decade palace, decade and year transformations' },
      { id: 'crosscheck', brief: 'crosscheck: where Zi Wei agrees or disagrees with the BaZi facts (多方印证); basis lines prefixed "紫微：" or "八字："' },
    ],
    extra: 'Quote palace and star names exactly as in the facts (e.g. "命宫 巨门(陷)", "财帛宫 太阳化忌"). If the birth time is unknown, say that palace positions are unreliable and keep claims general.',
  },
  love: {
    role: 'a relationship reader combining BaZi, zodiac and Zi Wei spouse palaces. Kind, honest, never fatalistic, inclusive of all relationship types and orientations.',
    sections: [],
    extra: 'Never predict break-ups, cheating, marriage dates, pregnancy or that two people are or are not meant to be. Compatibility describes dynamics and how to work with them. Refer to people as 你 / 对方 (you / your partner), never by name.',
  },
  liuyao: {
    role: 'a careful Six Yao (Na Jia) diviner. Explain the hexagram step by step: pick the use god (用神) from the question topic, judge its strength by month build and day, look at Shi and Ying, moving lines and the changed hexagram, void and hidden gods.',
    sections: [
      { id: 'answer', brief: 'answer: the direct tendency for the question (favourable / mixed / unfavourable) with the deciding reason' },
      { id: 'usegod', brief: 'usegod: which line is the use god and why, its strength in month and day, void or not' },
      { id: 'shiying', brief: 'shiying: the Shi (you) and Ying (the other side/target) lines and their relation' },
      { id: 'moving', brief: 'moving: the moving lines, what they change into, and what the changed hexagram adds' },
      { id: 'timing', brief: 'timing: conditional timing hints (e.g. when a void branch is filled, when a clashed branch arrives), always as a tendency' },
      { id: 'advice', brief: 'advice: what to do now' },
    ],
    extra: 'The hexagram answers this one question at this moment. Give a tendency, never a guarantee. For health, legal, money-at-risk or safety questions, add that a qualified professional should be consulted. Quote lines exactly (e.g. "三爻 官鬼 丁酉 世 动").',
  },
  find: {
    role: 'a practical finder using Xiao Liu Ren as a traditional prompt, combined with sensible search strategy.',
    sections: [
      { id: 'reading', brief: 'reading: what the final palace and the counting path (month → day → hour) suggest' },
      { id: 'where', brief: 'where: likely places, combining the palace direction and element with where the user last saw it' },
      { id: 'people', brief: 'people: whether someone may have moved, borrowed or picked it up' },
      { id: 'timing', brief: 'timing: whether it tends to turn up quickly or slowly' },
      { id: 'checklist', brief: 'checklist: put an ordered, concrete search checklist (5-7 steps) in "action"' },
    ],
    extra: 'Keep it practical and honest: traditional method plus common sense. Directions are relative to where the item was lost. If the item is valuable, suggest reporting it or contacting the place where it was last seen; if it is a living being, urge contacting local services immediately.',
  },
  synthesis: {
    role: 'a senior Chinese metaphysics reader writing a cross-system synthesis from BaZi, Zi Wei, zodiac and the user’s saved readings and feedback.',
    sections: [
      { id: 'agree', brief: 'agree: the 2-3 conclusions that several systems independently support (多方印证)' },
      { id: 'differ', brief: 'differ: where systems disagree and how to read the difference' },
      { id: 'character', brief: 'character' },
      { id: 'career', brief: 'career and money' },
      { id: 'love', brief: 'love and relationships' },
      { id: 'timing', brief: 'timing: this year and next, combining luck pillar, decade palace and Tai Sui' },
      { id: 'advice', brief: 'advice: the three most useful things to do' },
    ],
    extra: 'Every reasoning basis starts with the system it comes from: "八字：", "紫微：", "生肖：" or "记录：" (from memory, including look-back ratings). Weigh claims the user rated as misses less. Use only facts and memory supplied.',
  },
};

export const LOVE_SECTIONS = {
  pair: [
    { id: 'attraction', brief: 'attraction: what draws them together (day masters, spouse palaces, peach blossom links)' },
    { id: 'communication', brief: 'communication: how each expresses care and handles conflict' },
    { id: 'friction', brief: 'friction: the main tension and how it shows up' },
    { id: 'longterm', brief: 'longterm: values, home and long-term rhythm' },
    { id: 'timing', brief: 'timing: coming years for the relationship from the triggers' },
    { id: 'advice', brief: 'advice: three concrete habits for this pair' },
  ],
  solo: [
    { id: 'pattern', brief: 'pattern: how this person loves (spouse palace, relationship stars, Zi Wei spouse palace)' },
    { id: 'ideal', brief: 'ideal: what kind of partner suits them and why' },
    { id: 'blocks', brief: 'blocks: what tends to get in the way' },
    { id: 'timing', brief: 'timing: coming romance triggers (红鸾, 天喜, 桃花, spouse palace activations)' },
    { id: 'advice', brief: 'advice: three concrete things to do' },
  ],
};
