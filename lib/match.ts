import {
  branchClashes,
  branchCombinations,
  stemElements,
  stemPolarity,
} from '@/lib/bazi/calculate';

type ElementKey = 'wood' | 'fire' | 'earth' | 'metal' | 'water';
type Locale = 'en' | 'zh';

export interface MatchChart {
  name: string;
  pillars: { year: string; month: string; day: string; hour?: string };
  dayMaster: string;
  elementBalance: Record<ElementKey, number>;
}

const generates: Record<ElementKey, ElementKey> = {
  wood: 'fire',
  fire: 'earth',
  earth: 'metal',
  metal: 'water',
  water: 'wood',
};
const controls: Record<ElementKey, ElementKey> = {
  wood: 'earth',
  fire: 'metal',
  earth: 'water',
  metal: 'wood',
  water: 'fire',
};
const stemCombos: Record<string, string> = {
  甲: '己',
  己: '甲',
  乙: '庚',
  庚: '乙',
  丙: '辛',
  辛: '丙',
  丁: '壬',
  壬: '丁',
  戊: '癸',
  癸: '戊',
};
const trineGroups = ['申子辰', '亥卯未', '寅午戌', '巳酉丑'];

export interface MatchFactor {
  id: string;
  tone: 'harmony' | 'tension' | 'neutral';
  weight: number;
  title: string;
  detail: string;
  basis: string;
}

function branchRelation(a: string, b: string) {
  if (!a || !b) return 'none';
  if (a === b) return 'same';
  if (branchCombinations[a] === b) return 'combine';
  if (branchClashes[a] === b) return 'clash';
  if (trineGroups.some((group) => group.includes(a) && group.includes(b))) return 'trine';
  return 'none';
}

function weakest(balance: Record<ElementKey, number>) {
  return (Object.entries(balance) as Array<[ElementKey, number]>).sort(
    (x, y) => x[1] - y[1],
  )[0][0];
}

const ELEMENT_WORD: Record<ElementKey, { en: string; zh: string }> = {
  wood: { en: 'Wood', zh: '木' },
  fire: { en: 'Fire', zh: '火' },
  earth: { en: 'Earth', zh: '土' },
  metal: { en: 'Metal', zh: '金' },
  water: { en: 'Water', zh: '水' },
};

export function computeMatch(a: MatchChart, b: MatchChart, locale: Locale) {
  const zh = locale === 'zh';
  const factors: MatchFactor[] = [];
  const ea = stemElements[a.dayMaster] as ElementKey;
  const eb = stemElements[b.dayMaster] as ElementKey;
  const wa = ELEMENT_WORD[ea][locale];

  // 1. Day Master stems: the core "chemistry" in classical compatibility.
  if (stemCombos[a.dayMaster] === b.dayMaster) {
    factors.push({
      id: 'stem-combo',
      tone: 'harmony',
      weight: 18,
      title: zh ? '日主相合：天然的吸引' : 'Day Masters combine: natural pull',
      detail: zh
        ? '你们的日主是一组经典的「天干五合」。传统上被视为彼此吸引、容易靠近的组合。'
        : 'Your Day Masters form one of the five classical stem combinations, traditionally read as a strong mutual pull.',
      basis: `${a.dayMaster} + ${b.dayMaster} 天干五合`,
    });
  } else if (ea === eb) {
    factors.push({
      id: 'same-element',
      tone: 'neutral',
      weight: 6,
      title: zh ? `同为${wa}：很懂彼此` : `Both ${wa}: you speak the same language`,
      detail: zh
        ? '你们的核心五行相同，节奏和价值观容易相近；需要注意的是盲点也可能一样。'
        : 'You share a core element, so pace and values often feel familiar. The catch is that you may share blind spots too.',
      basis: `${a.dayMaster} / ${b.dayMaster} 比劫`,
    });
  } else if (generates[ea] === eb || generates[eb] === ea) {
    const giver = generates[ea] === eb ? a : b;
    const receiver = giver === a ? b : a;
    factors.push({
      id: 'generate',
      tone: 'harmony',
      weight: 12,
      title: zh ? '相生：一方滋养另一方' : 'A generating bond',
      detail: zh
        ? `${giver.name}的${ELEMENT_WORD[stemElements[giver.dayMaster] as ElementKey].zh}生${receiver.name}的${ELEMENT_WORD[stemElements[receiver.dayMaster] as ElementKey].zh}。常表现为一方自然地支持、成全另一方；要留意付出是否长期单向。`
        : `${giver.name}'s ${ELEMENT_WORD[stemElements[giver.dayMaster] as ElementKey].en} feeds ${receiver.name}'s ${ELEMENT_WORD[stemElements[receiver.dayMaster] as ElementKey].en}. One of you tends to support the other naturally. Check that the giving does not stay one-way for long.`,
      basis: `${giver.dayMaster} 生 ${receiver.dayMaster}`,
    });
  } else {
    const controller = controls[ea] === eb ? a : b;
    const controlled = controller === a ? b : a;
    factors.push({
      id: 'control',
      tone: 'tension',
      weight: -6,
      title: zh ? '相克：张力与成长' : 'A controlling bond: friction that shapes',
      detail: zh
        ? `${controller.name}的五行克${controlled.name}的五行。这种关系常带来火花和挑战，能逼彼此成长；若沟通不当，一方容易觉得被管束。`
        : `${controller.name}'s element checks ${controlled.name}'s. This often brings spark and challenge, and can push both of you to grow. Without care, one person may feel managed.`,
      basis: `${controller.dayMaster} 克 ${controlled.dayMaster}`,
    });
  }

  // 2. Spouse palace (day branch) relation.
  const dayRel = branchRelation(a.pillars.day[1], b.pillars.day[1]);
  if (dayRel === 'combine' || dayRel === 'trine') {
    factors.push({
      id: 'day-branch',
      tone: 'harmony',
      weight: dayRel === 'combine' ? 14 : 9,
      title: zh ? '日支相合：日常相处顺' : 'Day branches harmonise: easy daily life',
      detail: zh
        ? '日支常被看作「夫妻宫」，代表最亲近的日常相处。你们的日支相合，生活节奏容易对上。'
        : 'The day branch is the traditional "partner palace", the space of everyday closeness. Yours harmonise, so daily rhythms tend to fit.',
      basis: `${a.pillars.day[1]} ${b.pillars.day[1]} ${dayRel === 'combine' ? '六合' : '三合'}`,
    });
  } else if (dayRel === 'clash') {
    factors.push({
      id: 'day-branch',
      tone: 'tension',
      weight: -10,
      title: zh ? '日支相冲：生活习惯要磨合' : 'Day branches clash: habits need negotiating',
      detail: zh
        ? '你们的「夫妻宫」相冲，常见于作息、空间或处事方式明显不同。这不是不合适，而是需要更明确的约定。'
        : 'Your partner palaces clash. This often shows up as different routines, space needs or ways of handling things. It is not a verdict, just a sign that clear agreements matter more.',
      basis: `${a.pillars.day[1]} ${b.pillars.day[1]} 六冲`,
    });
  }

  // 3. Year branch (zodiac animals).
  const yearRel = branchRelation(a.pillars.year[1], b.pillars.year[1]);
  if (yearRel === 'combine' || yearRel === 'trine') {
    factors.push({
      id: 'year-branch',
      tone: 'harmony',
      weight: 6,
      title: zh ? '生肖相合' : 'Zodiac animals get along',
      detail: zh
        ? '你们的生肖属于传统相合的组合，家庭背景和社交圈子容易融合。'
        : 'Your zodiac animals are a traditionally friendly pairing, often read as families and social circles blending well.',
      basis: `${a.pillars.year[1]} ${b.pillars.year[1]} ${yearRel === 'combine' ? '六合' : '三合'}`,
    });
  } else if (yearRel === 'clash') {
    factors.push({
      id: 'year-branch',
      tone: 'tension',
      weight: -5,
      title: zh ? '生肖相冲' : 'Zodiac animals clash',
      detail: zh
        ? '生肖相冲在长辈眼里常被提起，现实中多表现为成长背景或家庭期待不同，值得早点聊开。'
        : 'Elders often mention this one. In practice it tends to mean different backgrounds or family expectations, worth talking about early.',
      basis: `${a.pillars.year[1]} ${b.pillars.year[1]} 六冲`,
    });
  }

  // 4. Element complement: does each bring what the other lacks?
  const needA = weakest(a.elementBalance);
  const needB = weakest(b.elementBalance);
  const aGivesB = a.elementBalance[needB] >= 2;
  const bGivesA = b.elementBalance[needA] >= 2;
  if (aGivesB || bGivesA) {
    factors.push({
      id: 'complement',
      tone: 'harmony',
      weight: aGivesB && bGivesA ? 12 : 7,
      title: zh ? '五行互补' : 'You fill each other’s gaps',
      detail: zh
        ? [
            bGivesA ? `${b.name}带来${a.name}较少的${ELEMENT_WORD[needA].zh}` : '',
            aGivesB ? `${a.name}带来${b.name}较少的${ELEMENT_WORD[needB].zh}` : '',
          ]
            .filter(Boolean)
            .join('；') + '。互补的关系常让人觉得「和你在一起更完整」。'
        : [
            bGivesA ? `${b.name} brings the ${ELEMENT_WORD[needA].en} that ${a.name} has least of` : '',
            aGivesB ? `${a.name} brings the ${ELEMENT_WORD[needB].en} that ${b.name} has least of` : '',
          ]
            .filter(Boolean)
            .join('; ') + '. Complementary pairs often say they feel more whole together.',
      basis: `${a.name}: ${needA} ${a.elementBalance[needA]} · ${b.name}: ${needB} ${b.elementBalance[needB]}`,
    });
  }

  const polaritySame = stemPolarity[a.dayMaster] === stemPolarity[b.dayMaster];
  factors.push({
    id: 'polarity',
    tone: 'neutral',
    weight: polaritySame ? 0 : 3,
    title: zh
      ? polaritySame
        ? '阴阳相同：步调接近'
        : '一阴一阳：互相平衡'
      : polaritySame
        ? 'Same polarity: similar tempo'
        : 'Yin meets Yang: a balancing pair',
    detail: zh
      ? polaritySame
        ? '你们日主阴阳相同，做事方式更像，也更容易同时急或同时退。'
        : '你们一阴一阳，一个偏外放、一个偏内收，常能互相补位。'
      : polaritySame
        ? 'You share the same polarity, so you work in a similar way, and may also speed up or retreat at the same time.'
        : 'One of you leans outward and the other inward, which often lets you cover for each other.',
    basis: `${a.dayMaster} ${stemPolarity[a.dayMaster]} · ${b.dayMaster} ${stemPolarity[b.dayMaster]}`,
  });

  const raw = 62 + factors.reduce((sum, factor) => sum + factor.weight, 0);
  const score = Math.max(38, Math.min(96, Math.round(raw)));
  const spark = Math.max(20, Math.min(98, 55 + (factors.find((f) => f.id === 'stem-combo') ? 30 : 0) + (factors.find((f) => f.id === 'control') ? 15 : 0) + (polaritySame ? -5 : 8)));
  const ease = Math.max(20, Math.min(98, 60 + factors.filter((f) => f.id.includes('branch')).reduce((s, f) => s + f.weight * 1.6, 0)));
  const growth = Math.max(20, Math.min(98, 58 + (factors.find((f) => f.id === 'complement')?.weight ?? 0) * 2 + (factors.find((f) => f.id === 'generate') ? 10 : 0) + (factors.find((f) => f.id === 'control') ? 8 : 0)));

  return {
    score,
    dimensions: {
      spark: Math.round(spark),
      ease: Math.round(ease),
      growth: Math.round(growth),
    },
    factors,
    elements: { a: ea, b: eb },
  };
}
