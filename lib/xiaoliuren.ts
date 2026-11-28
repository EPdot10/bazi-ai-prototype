// Xiao Liu Ren (小六壬): six palaces counted on the fingers. Pure and client-safe.

export const LIU_REN = [
  { key: '大安', element: 'wood', direction: { zh: '东方', en: 'East' }, spirit: '青龙', tone: 'good', zh: '安稳不动。失物多半没走远，常在原处或家中静处。', en: 'Stillness. A lost item usually has not gone far, often still at home or where it was last put down.' },
  { key: '留连', element: 'water', direction: { zh: '北方', en: 'North' }, spirit: '玄武', tone: 'slow', zh: '拖延纠缠。东西被遮挡或压住，需要耐心翻找；口诀说「失物南方见」。', en: 'Delay. The item is covered or tucked under something and takes patience. The verse says look to the south.' },
  { key: '速喜', element: 'fire', direction: { zh: '南方', en: 'South' }, spirit: '朱雀', tone: 'good', zh: '很快有消息。宜马上找，或问问身边的人；方向偏南、西南。', en: 'Quick news. Search now or ask the people around you; south or south-west.' },
  { key: '赤口', element: 'metal', direction: { zh: '西方', en: 'West' }, spirit: '白虎', tone: 'hard', zh: '口舌是非。可能被人挪动、借走或混入别人物品，要赶紧找；方向偏西。', en: 'Friction. Someone may have moved or borrowed it, or it got mixed with others’ things. Look quickly; west.' },
  { key: '小吉', element: 'wood', direction: { zh: '西南（坤方）', en: 'South-west' }, spirit: '六合', tone: 'good', zh: '和合有助。多半能找回，常有人帮忙；口诀说「失物在坤方」（西南）。', en: 'Help arrives. Usually recoverable, often with someone’s help; the verse points south-west.' },
  { key: '空亡', element: 'earth', direction: { zh: '中央', en: 'Centre' }, spirit: '勾陈', tone: 'hard', zh: '落空难寻。传统认为较难找回，但先查最常放、最显眼的中间位置。', en: 'Emptiness. Traditionally hard to recover, though check the obvious central spots first.' },
] as const;

export type LiuRenPalace = (typeof LIU_REN)[number];

const HOUR_ORDER = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

/** 大安起正月，月上起日，日上起时. */
export function liuRenSteps(lunarMonth: number, lunarDay: number, hourBranch: string) {
  const hourNumber = HOUR_ORDER.indexOf(hourBranch) + 1;
  const monthPos = (Math.abs(lunarMonth) - 1) % 6;
  const dayPos = (monthPos + lunarDay - 1) % 6;
  const hourPos = (dayPos + hourNumber - 1) % 6;
  return {
    hourNumber,
    steps: [
      { stage: 'month' as const, count: Math.abs(lunarMonth), palace: LIU_REN[monthPos].key },
      { stage: 'day' as const, count: lunarDay, palace: LIU_REN[dayPos].key },
      { stage: 'hour' as const, count: hourNumber, palace: LIU_REN[hourPos].key },
    ],
    result: LIU_REN[hourPos],
  };
}

export function liuRenPalace(key: string) {
  return LIU_REN.find((p) => p.key === key);
}
