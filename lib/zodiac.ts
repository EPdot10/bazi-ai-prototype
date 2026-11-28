// Chinese zodiac: animals, year elements and branch relationships. Pure and client-safe.

export const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'] as const;
export const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'] as const;
export type Branch = (typeof BRANCHES)[number];
type ElementKey = 'wood' | 'fire' | 'earth' | 'metal' | 'water';

export interface Animal {
  branch: Branch;
  glyph: string;
  en: { name: string; keywords: string; nature: string; strengths: string; watch: string; love: string; work: string };
  zh: { name: string; keywords: string; nature: string; strengths: string; watch: string; love: string; work: string };
  fixedElement: ElementKey;
  yinYang: 'yang' | 'yin';
  hours: string;
}

const a = (
  branch: Branch,
  glyph: string,
  fixedElement: ElementKey,
  yinYang: 'yang' | 'yin',
  hours: string,
  en: Animal['en'],
  zh: Animal['zh'],
): Animal => ({ branch, glyph, fixedElement, yinYang, hours, en, zh });

export const ANIMALS: Animal[] = [
  a('子', '鼠', 'water', 'yang', '23–01',
    { name: 'Rat', keywords: 'Quick, resourceful, observant', nature: 'The Rat reads a room in seconds and always has a plan B. It is the first sign of the cycle: alert, sociable and good at spotting openings others miss.', strengths: 'Adaptable, thrifty, sharp with numbers and people, loyal to a close circle.', watch: 'Can over-plan, hoard worry, or keep score quietly.', love: 'Affectionate and attentive once committed; needs a partner who shares plans and keeps promises.', work: 'Strategy, trading, research, operations: anywhere quick judgement pays.' },
    { name: '鼠', keywords: '机敏、善变通、观察力强', nature: '属鼠的人进门几秒就能看懂局面，永远留有后手。作为十二生肖之首，警觉、合群，善于发现别人忽略的机会。', strengths: '适应力强、会理财、对数字和人情都敏感，对亲近的人很讲义气。', watch: '容易想太多、暗自焦虑，或在心里默默记账。', love: '确定关系后体贴专一，需要一个愿意一起规划、说到做到的伴侣。', work: '策划、交易、研究、运营，凡是需要快速判断的地方都适合。' }),
  a('丑', '牛', 'earth', 'yin', '01–03',
    { name: 'Ox', keywords: 'Steady, patient, dependable', nature: 'The Ox moves at its own pace and finishes what it starts. It trusts effort over talk and earns respect slowly but permanently.', strengths: 'Reliable, disciplined, calm under pressure, honest.', watch: 'Stubbornness, holding resentment, resisting change too long.', love: 'Shows love through actions and constancy rather than words; slow to open, deeply loyal.', work: 'Engineering, finance, agriculture, craft, management of long projects.' },
    { name: '牛', keywords: '踏实、耐心、可靠', nature: '属牛的人按自己的节奏走，做事有始有终。相信行动胜过言语，赢得尊重虽慢，却很长久。', strengths: '可靠、自律、遇事沉着、为人实在。', watch: '固执、积怨不说、对变化反应太慢。', love: '用行动和长久陪伴表达爱，慢热但极忠诚。', work: '工程、财务、农业、手艺，以及需要长期推进的管理工作。' }),
  a('寅', '虎', 'wood', 'yang', '03–05',
    { name: 'Tiger', keywords: 'Brave, magnetic, independent', nature: 'The Tiger leads from the front. It is drawn to challenge, protects the underdog and hates being caged by rules it did not choose.', strengths: 'Courage, charisma, generosity, a strong sense of justice.', watch: 'Impulsiveness, impatience, clashing with authority.', love: 'Passionate and protective; needs freedom and a partner who is an equal, not a follower.', work: 'Leadership, entrepreneurship, advocacy, sport, field work.' },
    { name: '虎', keywords: '勇敢、有魅力、独立', nature: '属虎的人习惯冲在前面，喜欢挑战，爱打抱不平，最讨厌被不认同的规矩束缚。', strengths: '有胆识、有号召力、大方、正义感强。', watch: '冲动、急躁、容易和上级起冲突。', love: '热烈且有保护欲，需要自由，也需要一个势均力敌的伴侣。', work: '带团队、创业、公益倡导、体育、外勤。' }),
  a('卯', '兔', 'wood', 'yin', '05–07',
    { name: 'Rabbit', keywords: 'Gentle, tasteful, diplomatic', nature: 'The Rabbit prefers harmony and beauty. It wins through tact, patience and good taste rather than force.', strengths: 'Kind, refined, perceptive, careful with words and details.', watch: 'Avoiding conflict until it grows, indecision, over-sensitivity.', love: 'Romantic and considerate; looks for safety, warmth and gentle communication.', work: 'Design, writing, counselling, hospitality, diplomacy, healthcare support.' },
    { name: '兔', keywords: '温和、有品味、善协调', nature: '属兔的人偏爱和谐与美，靠分寸、耐心和品味取胜，而不是硬碰硬。', strengths: '善良、细腻、敏锐，说话做事都讲究分寸。', watch: '回避冲突直到问题变大、犹豫不决、过于敏感。', love: '浪漫体贴，追求安全感、温暖和温柔的沟通。', work: '设计、写作、咨询、服务业、外交协调、医护辅助。' }),
  a('辰', '龙', 'earth', 'yang', '07–09',
    { name: 'Dragon', keywords: 'Ambitious, vivid, confident', nature: 'The Dragon thinks big and carries an air of luck. It inspires others and expects a lot from itself and everyone around it.', strengths: 'Vision, energy, self-belief, generosity of spirit.', watch: 'Pride, perfectionism, impatience with slower people.', love: 'Grand gestures and high standards; happiest with someone who admires them and also challenges them.', work: 'Founding, performing, politics, finance, anything with a stage.' },
    { name: '龙', keywords: '有抱负、耀眼、自信', nature: '属龙的人格局大，自带运气感，能鼓舞别人，对自己和身边人要求都高。', strengths: '有远见、精力旺、自信、气度大。', watch: '骄傲、完美主义、对慢节奏的人没耐心。', love: '喜欢轰轰烈烈，标准高；最适合既欣赏又能制衡他们的人。', work: '创业、演艺、公共事务、金融，凡是有舞台的地方。' }),
  a('巳', '蛇', 'fire', 'yin', '09–11',
    { name: 'Snake', keywords: 'Wise, discreet, intuitive', nature: 'The Snake watches before it moves. It values depth, privacy and elegance, and often understands people better than they understand themselves.', strengths: 'Insight, composure, strategic patience, refined taste.', watch: 'Secrecy, suspicion, holding on too tightly.', love: 'Intense and devoted; needs trust built slowly and a partner who respects their inner world.', work: 'Research, analysis, psychology, finance, law, design.' },
    { name: '蛇', keywords: '睿智、内敛、直觉强', nature: '属蛇的人先观察再出手，重深度、重隐私、重格调，常常比别人自己更懂对方。', strengths: '洞察力、沉稳、懂得等待时机、品味好。', watch: '城府深、多疑、抓得太紧不放手。', love: '感情专注而深沉，信任要慢慢建立，需要伴侣尊重他们的内心世界。', work: '研究、分析、心理、金融、法律、设计。' }),
  a('午', '马', 'fire', 'yang', '11–13',
    { name: 'Horse', keywords: 'Free, energetic, warm', nature: 'The Horse needs room to run. It is open, sociable and quick to act, bringing energy to every group it joins.', strengths: 'Enthusiasm, honesty, independence, stamina.', watch: 'Restlessness, starting more than it finishes, impatience.', love: 'Falls fast and loves openly; needs a partner who gives space and enjoys adventure.', work: 'Sales, travel, media, sport, start-ups, any role with movement.' },
    { name: '马', keywords: '自由、有活力、热情', nature: '属马的人需要奔跑的空间，开朗合群、行动快，走到哪里都带来活力。', strengths: '热情、坦率、独立、有耐力。', watch: '坐不住、开头多收尾少、急性子。', love: '爱得快、爱得直接，需要一个给空间、也喜欢冒险的伴侣。', work: '销售、旅行、传媒、体育、初创公司，凡是要动起来的岗位。' }),
  a('未', '羊', 'earth', 'yin', '13–15',
    { name: 'Goat', keywords: 'Kind, creative, calm', nature: 'The Goat (also Sheep) is gentle and artistic. It thrives in peaceful, beautiful surroundings and cares deeply for others.', strengths: 'Empathy, imagination, patience, good taste.', watch: 'Worry, dependence on approval, avoiding hard decisions.', love: 'Tender and nurturing; wants reassurance and a home that feels safe.', work: 'Art, design, care work, teaching, food, gardening.' },
    { name: '羊', keywords: '善良、有创意、平和', nature: '属羊的人温柔、有艺术气质，在安静美好的环境里最能发挥，很会照顾别人。', strengths: '同理心、想象力、耐心、审美好。', watch: '爱操心、在意别人的认可、回避艰难决定。', love: '温柔会照顾人，需要被肯定，也需要一个有安全感的家。', work: '艺术、设计、照护、教育、餐饮、园艺。' }),
  a('申', '猴', 'metal', 'yang', '15–17',
    { name: 'Monkey', keywords: 'Clever, playful, inventive', nature: 'The Monkey solves problems for fun. It is curious, funny and quick to learn, and gets bored by routine.', strengths: 'Ingenuity, humour, adaptability, social intelligence.', watch: 'Restless focus, taking shortcuts, being too clever for its own good.', love: 'Fun and flirtatious; needs a partner who keeps up mentally and keeps things fresh.', work: 'Tech, product, marketing, entertainment, trading, teaching.' },
    { name: '猴', keywords: '聪明、风趣、有创意', nature: '属猴的人把解决问题当游戏，好奇、幽默、学得快，最怕一成不变。', strengths: '点子多、幽默、应变快、情商高。', watch: '注意力分散、爱走捷径、聪明反被聪明误。', love: '有趣会撩，需要一个思维跟得上、能常带来新鲜感的伴侣。', work: '科技、产品、营销、娱乐、交易、教学。' }),
  a('酉', '鸡', 'metal', 'yin', '17–19',
    { name: 'Rooster', keywords: 'Precise, honest, proud', nature: 'The Rooster notices every detail and says what it thinks. It is hardworking, organised and takes pride in doing things properly.', strengths: 'Diligence, honesty, organisation, courage to speak up.', watch: 'Criticism that lands too hard, perfectionism, vanity.', love: 'Loyal and practical; shows care by fixing and planning; needs appreciation in return.', work: 'Accounting, quality, editing, medicine, military, operations.' },
    { name: '鸡', keywords: '严谨、坦率、自尊心强', nature: '属鸡的人细节一个不落，有话直说，勤奋有条理，做事讲究做对做好。', strengths: '勤奋、诚实、有条理、敢于直言。', watch: '批评太直伤人、完美主义、爱面子。', love: '忠诚务实，用安排和打理来表达关心，也需要对方的肯定。', work: '会计、质控、编辑、医疗、纪律部门、运营。' }),
  a('戌', '狗', 'earth', 'yang', '19–21',
    { name: 'Dog', keywords: 'Loyal, fair, protective', nature: 'The Dog stands by its people and its principles. It is honest, dependable and quick to sense when something is not right.', strengths: 'Loyalty, integrity, responsibility, a strong moral compass.', watch: 'Anxiety, pessimism, being slow to trust.', love: 'Devoted and protective; needs honesty above everything.', work: 'Law, social work, security, healthcare, teaching, public service.' },
    { name: '狗', keywords: '忠诚、公正、有保护欲', nature: '属狗的人守护自己的人，也守护自己的原则，诚实可靠，对不对劲的事很敏感。', strengths: '忠诚、正直、有责任感、是非分明。', watch: '容易焦虑、悲观、信任来得慢。', love: '专一且护短，最看重真诚。', work: '法律、社工、安全、医疗、教育、公共服务。' }),
  a('亥', '猪', 'water', 'yin', '21–23',
    { name: 'Pig', keywords: 'Generous, easygoing, sincere', nature: 'The Pig enjoys life and shares it. It is warm, tolerant and trusting, and brings comfort to the people around it.', strengths: 'Generosity, sincerity, patience, enjoyment of simple pleasures.', watch: 'Naivety, indulgence, avoiding confrontation.', love: 'Warm and giving; happiest in a relaxed, affectionate home.', work: 'Hospitality, food, care, art, community work, finance with good partners.' },
    { name: '猪', keywords: '大方、随和、真诚', nature: '属猪的人会享受生活，也乐于分享，温厚包容、容易信任人，给身边人带来安心。', strengths: '大方、真诚、有耐心、懂得享受简单的快乐。', watch: '太天真、容易放纵、回避正面冲突。', love: '温暖愿意付出，在轻松亲密的家里最幸福。', work: '服务业、餐饮、照护、艺术、社区工作，搭配好伙伴做理财。' }),
];

export const STEM_ELEMENT: Record<string, ElementKey> = { 甲: 'wood', 乙: 'wood', 丙: 'fire', 丁: 'fire', 戊: 'earth', 己: 'earth', 庚: 'metal', 辛: 'metal', 壬: 'water', 癸: 'water' };
export const ELEMENT_WORD: Record<ElementKey, { en: string; zh: string }> = {
  wood: { en: 'Wood', zh: '木' },
  fire: { en: 'Fire', zh: '火' },
  earth: { en: 'Earth', zh: '土' },
  metal: { en: 'Metal', zh: '金' },
  water: { en: 'Water', zh: '水' },
};

export function animalOf(branch: string) {
  return ANIMALS.find((x) => x.branch === branch) ?? ANIMALS[0];
}

/** Sexagenary year by number. The zodiac year starts at Li Chun (about 4 February), not 1 January. */
export function yearGanZhi(year: number) {
  const i = (((year - 4) % 60) + 60) % 60;
  return `${STEMS[i % 10]}${BRANCHES[i % 12]}`;
}

export type RelationKind = 'same' | 'liuhe' | 'sanhe' | 'chong' | 'xing' | 'hai' | 'po' | 'none';

const LIU_HE = ['子丑', '寅亥', '卯戌', '辰酉', '巳申', '午未'];
const SAN_HE = ['申子辰', '亥卯未', '寅午戌', '巳酉丑'];
const CHONG = ['子午', '丑未', '寅申', '卯酉', '辰戌', '巳亥'];
const XING = ['寅巳', '巳申', '申寅', '丑戌', '戌未', '未丑', '子卯'];
const SELF_XING = ['辰', '午', '酉', '亥'];
const HAI = ['子未', '丑午', '寅巳', '卯辰', '申亥', '酉戌'];
const PO = ['子酉', '卯午', '辰丑', '未戌', '寅亥', '巳申'];

const pair = (list: string[], x: string, y: string) => list.some((p) => (p[0] === x && p[1] === y) || (p[0] === y && p[1] === x));

/** All traditional relationships between two branches, strongest first. */
export function branchRelations(x: string, y: string): RelationKind[] {
  const out: RelationKind[] = [];
  if (x === y) {
    out.push('same');
    if (SELF_XING.includes(x)) out.push('xing');
    return out;
  }
  if (pair(LIU_HE, x, y)) out.push('liuhe');
  if (SAN_HE.some((g) => g.includes(x) && g.includes(y))) out.push('sanhe');
  if (pair(CHONG, x, y)) out.push('chong');
  if (pair(XING, x, y)) out.push('xing');
  if (pair(HAI, x, y)) out.push('hai');
  if (pair(PO, x, y)) out.push('po');
  return out.length ? out : ['none'];
}

export const RELATION_META: Record<RelationKind, { zh: string; term: string; en: string; tone: 'good' | 'mixed' | 'hard' | 'neutral'; enText: string; zhText: string }> = {
  same: { zh: '同属相', term: '本命年', en: 'Same sign', tone: 'mixed', enText: 'You share the same animal: instantly familiar, with the same strengths and the same blind spots.', zhText: '同一个属相：一见如故，优点相同，盲点也相同。' },
  liuhe: { zh: '六合', term: '六合', en: 'Secret friends', tone: 'good', enText: 'One of the six “secret friend” pairs: a quiet, natural support that grows with time.', zhText: '六合是「暗中相助」的一对：默契自然，越处越合。' },
  sanhe: { zh: '三合', term: '三合', en: 'Same team', tone: 'good', enText: 'You belong to the same trine of three animals that share an element and an outlook. Easy cooperation.', zhText: '同属一个三合局，五行同气、想法接近，合作顺手。' },
  chong: { zh: '相冲', term: '相冲', en: 'Opposites', tone: 'hard', enText: 'You sit opposite each other on the zodiac wheel: strong attraction or friction, rarely indifference. Clashes push change.', zhText: '在生肖轮上正对面：要么强烈吸引，要么摩擦不断，很少平淡。相冲也带来变化。' },
  xing: { zh: '相刑', term: '相刑', en: 'Testing', tone: 'hard', enText: 'A “punishment” pairing: you tend to test each other’s limits. Clear rules and respect help.', zhText: '相刑：彼此容易试探对方底线，讲清规则、互相尊重会好很多。' },
  hai: { zh: '相害', term: '相害', en: 'Hidden friction', tone: 'hard', enText: 'A “harm” pairing: small misunderstandings that pile up if left unspoken.', zhText: '相害：小误会容易积累，有话及时说开就好。' },
  po: { zh: '相破', term: '相破', en: 'Disruption', tone: 'mixed', enText: 'A “break” pairing: plans can get interrupted. Mild compared with a clash.', zhText: '相破：计划容易被打断，程度比相冲轻。' },
  none: { zh: '平和', term: '', en: 'Neutral', tone: 'neutral', enText: 'No classical bond or friction between these signs: the relationship is shaped more by the people than the animals.', zhText: '两个属相之间没有特别的合或冲，关系更多取决于两个人本身。' },
};

export type TaiSuiKind = 'zhi' | 'chong' | 'xing' | 'hai' | 'po' | 'he' | 'none';

/** How a birth animal meets the animal of a given year (Tai Sui). */
export function taiSui(birthBranch: string, yearBranch: string): TaiSuiKind[] {
  const rel = branchRelations(birthBranch, yearBranch);
  const out: TaiSuiKind[] = [];
  if (rel.includes('same')) out.push('zhi');
  if (rel.includes('chong')) out.push('chong');
  if (rel.includes('xing')) out.push('xing');
  if (rel.includes('hai')) out.push('hai');
  if (rel.includes('po')) out.push('po');
  if (!out.length && (rel.includes('liuhe') || rel.includes('sanhe'))) out.push('he');
  return out.length ? out : ['none'];
}

export const TAI_SUI_META: Record<TaiSuiKind, { zh: string; en: string; tone: 'good' | 'mixed' | 'hard' | 'neutral'; zhText: string; enText: string }> = {
  zhi: { zh: '值太岁（本命年）', en: 'Your own year', tone: 'mixed', zhText: '本命年：这一年的主题跟你自己高度相关，变化多、存在感强。宜主动规划，少冲动做大决定。', enText: 'Your own animal’s year: a year of self-focus and change. Plan deliberately and avoid rushed big decisions.' },
  chong: { zh: '冲太岁', en: 'Clashing the year', tone: 'hard', zhText: '与流年相冲：容易有搬迁、换工作、关系调整等变动。顺势而为，把变化变成主动选择。', enText: 'Opposite the year’s animal: expect movement such as moves, job or relationship changes. Choose the change rather than resist it.' },
  xing: { zh: '刑太岁', en: 'Tested by the year', tone: 'hard', zhText: '与流年相刑：压力和规矩感变强，注意文书、合约和人际分寸。', enText: 'In a testing relation with the year: more pressure and rules. Read contracts carefully and keep boundaries clear.' },
  hai: { zh: '害太岁', en: 'Hidden friction with the year', tone: 'hard', zhText: '与流年相害：小人小误会多，凡事留记录，重要的话当面说清。', enText: 'Hidden friction with the year: more small misunderstandings. Keep records and say important things face to face.' },
  po: { zh: '破太岁', en: 'Disrupted by the year', tone: 'mixed', zhText: '与流年相破：计划容易被打乱，多留余地和备选方案。', enText: 'Disrupted by the year: plans may get interrupted, so leave buffers and a plan B.' },
  he: { zh: '合太岁', en: 'Supported by the year', tone: 'good', zhText: '与流年相合：容易得到助力和好人缘，适合推进合作。', enText: 'In harmony with the year: help and goodwill come more easily. Good for partnerships.' },
  none: { zh: '平稳', en: 'Neutral year', tone: 'neutral', zhText: '与流年没有明显的合冲，这一年更看个人八字和大运。', enText: 'No strong relation with the year’s animal: your full chart and luck pillar matter more.' },
};

export function zodiacSummary(yearPillar: string, years: number[]) {
  const stem = yearPillar[0];
  const branch = yearPillar[1];
  const animal = animalOf(branch);
  return {
    yearPillar,
    animal,
    element: STEM_ELEMENT[stem],
    years: years.map((y) => {
      const gz = yearGanZhi(y);
      return { year: y, ganZhi: gz, animal: animalOf(gz[1]), taiSui: taiSui(branch, gz[1]) };
    }),
    relations: ANIMALS.map((other) => ({ branch: other.branch, relations: branchRelations(branch, other.branch) })),
  };
}
