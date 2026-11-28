import { MORE_GLOSSARY } from '@/lib/content/glossary-more';

// Original bilingual glossary for BaZi terms. Shown when a user taps a term.
export interface GlossaryEntry {
  key: string;
  group: 'god' | 'stage' | 'star' | 'concept' | 'ziwei' | 'palace' | 'liuyao' | 'zodiac' | 'find';
  en: { name: string; short: string; body: string };
  zh: { short: string; body: string };
  aliases?: string[];
}

const g = (
  key: string,
  group: GlossaryEntry['group'],
  enName: string,
  enShort: string,
  enBody: string,
  zhShort: string,
  zhBody: string,
): GlossaryEntry => ({ key, group, en: { name: enName, short: enShort, body: enBody }, zh: { short: zhShort, body: zhBody } });

export const GLOSSARY: GlossaryEntry[] = [
  // Ten gods
  g('日主', 'god', 'Day Master', 'The stem of your birth day: the part of the chart that is you.', 'Every other character is read in relation to the Day Master. Its element and strength set the tone for how the rest of the chart is interpreted.', '出生那天的天干，代表你自己。', '命盘里其他所有字，都以日主为中心来定义关系。日主的五行和强弱，决定了整张盘的解读方向。'),
  g('比肩', 'god', 'Companion (Friend)', 'Same element and polarity as you: peers, self-reliance.', 'Companion stands for siblings, friends and equals, and for your own will. In balance it gives confidence and the ability to stand on your own; in excess it can bring stubbornness or competition over shared resources.', '与日主同五行同阴阳：同辈、自立。', '比肩代表兄弟朋友、平辈，也代表自我意志。适度时自信独立，过多时容易固执，或与人争夺资源。'),
  g('劫财', 'god', 'Rob Wealth (Rival)', 'Same element, opposite polarity: drive, rivalry, boldness.', 'Rob Wealth is energy that competes. It gives courage and a willingness to take risks, and it can also mean money flowing out through friends, impulse or competition.', '与日主同五行异阴阳：冲劲、竞争。', '劫财是带竞争性的能量，给人胆识和冒险精神；也可能表现为因朋友、冲动或竞争而破财。'),
  g('食神', 'god', 'Eating God (Output)', 'What you produce with ease: talent, enjoyment, generosity.', 'Eating God is the calm, pleasurable side of self-expression: craft, food, creativity and a relaxed temperament. It also gently restrains Seven Killings, softening pressure.', '日主所生、同阴阳：才华、享受、温和的表达。', '食神是从容愉快的自我表达：手艺、美食、创造力和随和的性情。它也能温和地制住七杀，化解压力。'),
  g('伤官', 'god', 'Hurting Officer (Expression)', 'Sharp, brilliant self-expression that questions rules.', 'Hurting Officer is talent with an edge: eloquence, originality and a refusal to accept bad rules. It shines in creative and reform work, and can clash with authority when unmanaged.', '日主所生、异阴阳：锋芒、才气、挑战规则。', '伤官是带锋芒的才华：口才、原创力、不服不合理的规矩。在创作和改革中很出色，不加收敛时容易与上级冲突。'),
  g('偏财', 'god', 'Indirect Wealth', 'Wealth that comes from opportunity, deals and people.', 'Indirect Wealth is money and resources from outside the usual path: business, side income, networks. It brings generosity and social ease, and can also mean money that comes and goes.', '日主所克、同阴阳：机会之财、人脉。', '偏财是常规之外的钱和资源：生意、副业、人脉。为人大方、善交际，也可能来得快去得快。'),
  g('正财', 'god', 'Direct Wealth', 'Steady income earned through effort and reliability.', 'Direct Wealth is the salary, the savings and the practical commitments of life. It favours diligence and careful management. In traditional reading it can also stand for a stable partner in a man’s chart.', '日主所克、异阴阳：正当收入、踏实。', '正财代表工资、积蓄和生活中的实际责任，重勤恳与理财。传统上在男命中也可代表稳定的伴侣。'),
  g('七杀', 'god', 'Seven Killings (Pressure)', 'Intense pressure and challenge that can forge strength.', 'Seven Killings attacks the Day Master directly. It brings stress, rivals and demanding situations, and also decisiveness and the drive to conquer them. Controlled by Eating God or balanced by Resource, it becomes authority and courage.', '克日主、同阴阳：压力、挑战、魄力。', '七杀直接克制日主，带来压力、对手和严苛的局面，也带来果断和征服困难的魄力。有食神制或印星化时，可转为威权与胆识。'),
  g('正官', 'god', 'Direct Officer (Order)', 'Structure, rules, reputation and responsibility.', 'Direct Officer is legitimate authority: discipline, status, a good name. It favours careers inside institutions. In traditional reading it can also represent a husband in a woman’s chart.', '克日主、异阴阳：规矩、名誉、责任。', '正官是正当的约束：纪律、地位、名声，利于在体制内发展。传统上在女命中也可代表丈夫。'),
  g('偏印', 'god', 'Indirect Resource (Insight)', 'Unconventional knowledge, intuition, solitude.', 'Indirect Resource supports you in unusual ways: niche skills, spirituality, intuition and independent study. In excess it can bring isolation or overthinking, and it can suppress Eating God.', '生日主、同阴阳：偏门学问、直觉、独处。', '偏印以不寻常的方式支持你：冷门技艺、玄学、直觉、自学。过多时容易孤僻多思，也会克制食神。'),
  g('正印', 'god', 'Direct Resource (Support)', 'Nurture, learning, protection and credentials.', 'Direct Resource is the mother figure, education and the people or systems that look after you. It gives kindness, patience and a love of learning; too much can make a person dependent or slow to act.', '生日主、异阴阳：照顾、学业、贵人庇护。', '正印象征母亲、教育，以及照顾你的人和系统。带来仁慈、耐心和好学；过多时容易依赖、行动迟缓。'),
  // Twelve life stages
  g('长生', 'stage', 'Birth (Chang Sheng)', 'A fresh start: energy beginning to grow.', 'The first of the twelve life stages. The Day Master here is like a newborn: hopeful and full of potential.', '生命刚开始：生机初现。', '十二长生之首，日主在此如新生，充满希望和潜力。'),
  g('沐浴', 'stage', 'Bathing (Mu Yu)', 'Young and unguarded: charm, change, instability.', 'Like a child being bathed: vulnerable, attractive and easily influenced. Traditionally linked with romance and restlessness.', '如婴儿沐浴：魅力、变动、不稳。', '如婴儿洗浴，脆弱而迷人，易受影响，传统上与桃花和不安定相关。'),
  g('冠带', 'stage', 'Capping (Guan Dai)', 'Coming of age: confidence and image.', 'The young adult dressing up for the world. Pride, presentation and growing competence.', '成年加冠：自信、形象。', '如年轻人穿戴整齐走向社会，重形象，能力渐长。'),
  g('临官', 'stage', 'Officer (Lin Guan)', 'Strong and capable: ready to work and lead.', 'Energy is mature and self-sufficient. Also called 建禄. A good sign of independence.', '强健成熟：能独当一面。', '能量成熟自足，又称建禄，是独立自强的好兆头。'),
  g('帝旺', 'stage', 'Peak (Di Wang)', 'At full strength: power, but also the turning point.', 'The strongest stage. Energy is at its height, which also means it will begin to decline.', '最旺盛：力量巅峰，也是转折点。', '最强的阶段，能量登峰，也意味着随后转弱。'),
  g('衰', 'stage', 'Decline (Shuai)', 'Experienced but slowing: steadiness over force.', 'Past the peak. Less force, more experience and composure.', '过了巅峰：沉稳胜于冲劲。', '过了巅峰，冲劲减少，经验和沉稳增加。'),
  g('病', 'stage', 'Illness (Bing)', 'Energy weakened: sensitivity and care needed.', 'A symbolic stage of weakness, read as sensitivity and empathy, not literal illness.', '能量转弱：敏感、需要照顾。', '象征性的虚弱阶段，多解读为敏感和同理心，并非真的生病。'),
  g('死', 'stage', 'Death (Si)', 'Energy at rest: stillness, depth, letting go.', 'A symbolic stage of stillness. It points to depth and quiet persistence, never a literal prediction.', '能量静止：沉静、深度、放下。', '象征静止的阶段，代表深沉与默默坚持，绝不是字面上的预测。'),
  g('墓', 'stage', 'Tomb (Mu)', 'Stored away: saving, collecting, keeping.', 'Energy is stored like treasure in a vault. Linked with accumulation and holding things in.', '收藏入库：积蓄、收敛。', '能量如宝物入库，与积累、收藏和内敛相关。'),
  g('绝', 'stage', 'Extinction (Jue)', 'Empty and open: an ending before renewal.', 'The cycle bottoms out. Read as a clean slate and openness to new paths.', '空而后新：旧的结束，新的未来。', '循环跌到谷底，解读为归零和对新方向的开放。'),
  g('胎', 'stage', 'Conception (Tai)', 'A new seed forming: plans and possibilities.', 'Something new is conceived but not yet visible. Ideas and early plans.', '新的种子：计划与可能。', '新事物已经孕育但还看不见，代表想法与初步计划。'),
  g('养', 'stage', 'Nurturing (Yang)', 'Being cared for: growth with support.', 'Like a child in the womb being nourished. Growth through care and patience.', '被养育：在支持中成长。', '如胎儿被滋养，在照顾和耐心中成长。'),
  // Shen sha
  g('天乙贵人', 'star', 'Heavenly Noble', 'The most important helper star: support appears when needed.', 'Traditionally the strongest benefactor star. It suggests that help, mentors or lucky timing tend to arrive at difficult moments.', '最重要的贵人星：关键时刻有人相助。', '传统上最有力的贵人星，代表困难时常有人帮忙、遇到贵人或时机凑巧。'),
  g('天德贵人', 'star', 'Heavenly Virtue', 'Protective virtue: problems tend to soften.', 'A protective star linked with kindness and moral credit. Difficulties are said to resolve more gently.', '天德护佑：逢凶易化。', '与仁厚和德行相关的护佑之星，传说遇到困难时较容易化解。'),
  g('月德贵人', 'star', 'Monthly Virtue', 'Gentle protection and goodwill from others.', 'Similar to Heavenly Virtue: a calm, kind disposition that tends to attract goodwill.', '月德护佑：心性温和，人缘好。', '与天德相近，性情温厚，容易得到他人善意。'),
  g('文昌', 'star', 'Literary Star', 'Intelligence, study, writing and credentials.', 'In BaZi, Wen Chang is a symbolic star linked with quick learning and writing. In Zi Wei Dou Shu it is a supporting star for exams, documents, refinement and reputation. A 化忌 on it warns about paperwork mistakes.', '聪明、学业、文书、功名。', '八字里的文昌是神煞，主聪明好学、文笔好。紫微斗数里的文昌是辅星，主考试、文书、气质与名声；文昌化忌时要注意文书差错。'),
  g('禄神', 'star', 'Prosperity Star', 'A steady livelihood and self-reliance.', 'The Day Master’s own “salary” position: earning by one’s own ability.', '衣食之禄，自食其力。', '日主的「俸禄」位置，代表靠自己的能力谋生。'),
  g('羊刃', 'star', 'Goat Blade', 'Fierce strength: courage that needs direction.', 'An intensely strong position for yang Day Masters. Bravery and drive, and a tendency to be forceful or impulsive.', '刚烈之气：勇敢但需要引导。', '阳干日主的极旺之位，勇猛有冲劲，也容易强硬冲动。'),
  g('桃花', 'star', 'Peach Blossom', 'Charm and attraction: popularity and romance.', 'Also called Xian Chi. Linked with charisma, aesthetics and romantic opportunities.', '魅力与吸引力：人缘、恋爱。', '又称咸池，与个人魅力、审美和恋爱机会相关。'),
  g('驿马', 'star', 'Travelling Horse', 'Movement: travel, relocation, changes of job.', 'Points to mobility. Often active in people who travel, move abroad or change roles.', '奔波走动：出行、迁居、换工作。', '主动态，常见于经常出行、移居海外或变换岗位的人。'),
  g('华盖', 'star', 'Canopy', 'Artistic, spiritual and solitary tendencies.', 'Linked with art, religion, philosophy and a taste for solitude.', '艺术、玄学、孤高。', '与艺术、宗教、哲学和喜欢独处相关。'),
  g('红鸾', 'star', 'Red Phoenix', 'A romance and celebration star.', 'Linked with love, marriage and joyful events, especially when activated by the year.', '红鸾星动：姻缘、喜事。', '与恋爱、婚姻和喜事相关，流年引动时更明显。'),
  g('天喜', 'star', 'Heavenly Joy', 'Happy events and celebrations.', 'A companion to Red Phoenix: celebrations, good news and lighter moods.', '喜庆之星。', '与红鸾相伴，主喜事、好消息和愉快的心情。'),
  // Concepts
  g('天干', 'concept', 'Heavenly Stems', 'The top character of each pillar: the visible energy.', 'Ten stems from 甲 to 癸, five elements each in yang and yin. Stems show what is outward and visible.', '每柱上方的字：外显的能量。', '甲到癸共十个，五行各分阴阳。天干代表外显、看得见的一面。'),
  g('地支', 'concept', 'Earthly Branches', 'The bottom character of each pillar: the root.', 'Twelve branches, also the twelve zodiac animals. Branches are the roots and hold hidden stems inside.', '每柱下方的字：根基。', '十二地支，也就是十二生肖。地支是根，里面还藏着天干。'),
  g('藏干', 'concept', 'Hidden Stems', 'Stems stored inside a branch: the inner layer.', 'Each branch contains one to three stems. They show influences that are present but less visible.', '地支里藏着的天干：内在的一层。', '每个地支里藏有一到三个天干，代表存在但不那么外显的影响。'),
  g('纳音', 'concept', 'Na Yin', 'The poetic element of a pillar, such as “Sword-edge Metal”.', 'Each of the sixty pillar pairs has a traditional poetic element name. It adds imagery rather than changing the main reading.', '每柱的诗意五行，如「剑锋金」。', '六十甲子各有一个传统的纳音五行名称，增加意象，但不改变主要判断。'),
  g('十二长生', 'concept', 'Twelve Life Stages', 'How strong the Day Master is on each branch.', 'A twelve-step cycle from Birth to Nurturing describing the Day Master’s strength on a given branch.', '日主在各地支上的强弱阶段。', '从长生到养共十二个阶段，描述日主落在某个地支上的力量状态。'),
  g('神煞', 'concept', 'Symbolic Stars', 'Traditional markers such as Heavenly Noble or Peach Blossom.', 'Shen sha are rule-based markers added to the chart. They colour the reading but are secondary to the ten gods and element balance.', '天乙贵人、桃花等传统标记。', '神煞是按规则标注的辅助星曜，为解读增色，但地位次于十神和五行平衡。'),
  g('空亡', 'concept', 'Void (Kong Wang)', 'Branches that are “empty” in this chart.', 'Two branches are void based on the day pillar. A pillar sitting in void is said to deliver less than it promises, or to deliver later.', '本盘里「落空」的地支。', '根据日柱推出两个空亡地支。落在空亡的柱，传说其作用较弱或延迟。'),
  g('大运', 'concept', 'Luck Pillars', 'Ten-year phases that shape each decade.', 'Luck pillars change every ten years from a calculated starting age. They describe the backdrop of each decade.', '每十年一换的大环境。', '从起运年龄开始，每十年换一步大运，描述每个十年的大背景。'),
  g('流年', 'concept', 'Annual Pillar', 'The pillar of a particular year and how it meets your chart.', 'Each year has its own stem and branch. Its relation to your Day Master shows the year’s main theme.', '每一年的干支，与命盘的互动。', '每一年都有自己的干支，与日主的关系代表这一年的主题。'),
  g('命宫', 'concept', 'Life Palace', 'The palace of the self: in Zi Wei it is the core of the chart; in BaZi a supporting clue.', 'In Zi Wei Dou Shu the Life Palace is the first and most important of the twelve palaces: its stars describe temperament, talents and the overall direction of life. In BaZi, the life palace is a derived pillar from the birth month and hour, used as a supplementary clue.', '代表自己的宫位：紫微斗数的核心，八字的辅助线索。', '在紫微斗数里，命宫是十二宫之首，宫内星曜描述性格、天赋和人生大方向。在八字里，命宫由出生月和时辰推出，作为看性情的辅助线索。'),
  g('胎元', 'concept', 'Conception Pillar', 'A derived pillar for the months before birth.', 'A supplementary pillar used by some schools to refine a reading.', '推算受孕时期的辅助一柱。', '部分流派用来补充判断的一柱。'),
];

const ALL = [...GLOSSARY, ...MORE_GLOSSARY];

export type GlossaryGroup = GlossaryEntry['group'];

/** Looks a term up; `prefer` picks the module's meaning when a term exists in several systems (e.g. 七杀). */
export function glossaryEntry(key: string, prefer?: GlossaryGroup[]) {
  const clean = key.trim();
  const hits = ALL.filter((entry) => entry.key === clean);
  const pool = hits.length ? hits : ALL.filter((entry) => entry.aliases?.includes(clean));
  if (prefer?.length) {
    const preferred = pool.find((entry) => prefer.includes(entry.group));
    if (preferred) return preferred;
  }
  return pool[0];
}
