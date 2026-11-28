// Original editorial copy for the ten Day Masters (日主 / 日元).
// These are cultural archetypes used for reflection, not predictions.

export type Element = 'wood' | 'fire' | 'earth' | 'metal' | 'water';
export type Locale = 'en' | 'zh';

export interface DayMasterCopy {
  title: string;
  image: string;
  tagline: string;
  keywords: [string, string, string];
  essence: string;
  atBest: string;
  underPressure: string;
  inLove: string;
  atWork: string;
  growthEdge: string;
}

export interface DayMaster {
  stem: string;
  slug: string;
  pinyin: string;
  element: Element;
  polarity: 'yang' | 'yin';
  /** Day Masters whose stem forms a classical combination (天干五合). */
  combinesWith: string;
  en: DayMasterCopy;
  zh: DayMasterCopy;
}

export const DAY_MASTERS: DayMaster[] = [
  {
    stem: '甲',
    slug: 'jia-wood',
    pinyin: 'Jiǎ',
    element: 'wood',
    polarity: 'yang',
    combinesWith: '己',
    en: {
      title: 'Yang Wood',
      image: 'The Tall Tree',
      tagline: 'Grows straight toward the light, and gives others shade.',
      keywords: ['Principled', 'Protective', 'Forward-moving'],
      essence:
        'Jia is the trunk of a great tree: upright, steady, and always growing. People with a Jia Day Master tend to lead by direction rather than force. You feel most like yourself when you are building something that will still be standing in ten years.',
      atBest:
        'Reliable and generous, you set a clear course and make room for others to grow beside you. Your sense of fairness is strong and visible.',
      underPressure:
        'A tree does not bend easily. Under stress you may become stubborn, take on too much alone, or refuse a better route because it is not the one you planned.',
      inLove:
        'You show care by protecting and providing. Trust grows when a partner respects your independence and you learn to ask for support before you are exhausted.',
      atWork:
        'Strong in roles that need long-term vision, mentoring or building from the ground up. Environments with constant short-term reshuffling can drain you.',
      growthEdge:
        'Flexibility is not weakness. Practise changing the plan while keeping the purpose.',
    },
    zh: {
      title: '甲木',
      image: '参天大树',
      tagline: '向光而长，也为身边的人撑起一片荫。',
      keywords: ['正直', '担当', '向上'],
      essence:
        '甲木像一棵大树的主干：挺拔、稳定、一直在生长。甲木日主的人往往靠方向感而不是强势去带领别人。当你在建造一件十年后依然屹立的事情时，最像你自己。',
      atBest: '可靠、大方，能定下清楚的方向，也愿意给别人成长的空间。公平感强，而且看得见。',
      underPressure:
        '大树不容易弯。压力之下你可能变得固执，一个人扛下太多，或因为不是原计划而拒绝更好的路。',
      inLove: '你用保护和付出来表达在乎。对方尊重你的独立、你也学会在累垮之前开口求助，信任就会长起来。',
      atWork: '适合需要长期眼光、带人或从零搭建的角色。短期内频繁调整方向的环境容易消耗你。',
      growthEdge: '灵活不等于软弱。练习改变计划，但不改变初心。',
    },
  },
  {
    stem: '乙',
    slug: 'yi-wood',
    pinyin: 'Yǐ',
    element: 'wood',
    polarity: 'yin',
    combinesWith: '庚',
    en: {
      title: 'Yin Wood',
      image: 'The Climbing Vine',
      tagline: 'Finds a way around every wall, and blooms anyway.',
      keywords: ['Adaptable', 'Perceptive', 'Resilient'],
      essence:
        'Yi is the vine, the grass and the flowering plant: soft-looking, impossible to keep down. A Yi Day Master reads a room quickly and grows through connection. Your strength is less a straight line than a living network.',
      atBest:
        'Tactful, creative and quietly persistent. You notice what others miss and know how to make a difficult situation work.',
      underPressure:
        'You may over-adapt, saying yes to keep the peace, or lean on one person or system too heavily and lose your own shape.',
      inLove:
        'Warm and attentive, you notice small needs. You thrive with someone steady who also lets you be seen, not just useful.',
      atWork:
        'Excellent at relationships, design, negotiation and anything that needs a light touch. Rigid, isolating cultures make you wilt.',
      growthEdge:
        'Name your own preference first, then decide whether to adapt.',
    },
    zh: {
      title: '乙木',
      image: '攀援藤蔓',
      tagline: '遇墙绕行，照样开花。',
      keywords: ['灵活', '敏锐', '韧性'],
      essence:
        '乙木是藤、是草、是花：看起来柔软，却压不倒。乙木日主很会读懂场合，靠联结生长。你的力量不是一条直线，而是一张活的关系网。',
      atBest: '圆融、有创意、安静地坚持。你能看见别人忽略的细节，也知道怎样让难局转圜。',
      underPressure: '可能过度迁就，为了和气一直说好；或太依赖某个人、某个系统，失去自己的形状。',
      inLove: '温暖细心，能察觉对方的小需要。你适合一个稳定、同时愿意真正看见你而不只是需要你的人。',
      atWork: '擅长人际、设计、谈判，和一切需要分寸感的工作。僵化、孤立的环境会让你枯萎。',
      growthEdge: '先说出自己的偏好，再决定要不要配合。',
    },
  },
  {
    stem: '丙',
    slug: 'bing-fire',
    pinyin: 'Bǐng',
    element: 'fire',
    polarity: 'yang',
    combinesWith: '辛',
    en: {
      title: 'Yang Fire',
      image: 'The Sun',
      tagline: 'Shines on everyone, and asks little in return.',
      keywords: ['Warm', 'Expressive', 'Optimistic'],
      essence:
        'Bing is the sun at midday: bright, open and impossible to ignore. People with a Bing Day Master tend to energise a room simply by entering it. You want things to be visible, honest and shared.',
      atBest:
        'Generous and encouraging, you bring momentum and make people feel included. You say what you mean.',
      underPressure:
        'Sunlight can burn. You may overpromise, push for speed, or feel hurt when your effort is not noticed.',
      inLove:
        'Open-hearted and demonstrative. You need warmth returned, and a partner who can be honest with you without dimming you.',
      atWork:
        'Natural in leadership, teaching, performance, sales or launching new things. Secretive or joyless workplaces drain you fast.',
      growthEdge:
        'Rest is part of shining. Pace yourself so the warmth lasts.',
    },
    zh: {
      title: '丙火',
      image: '正午太阳',
      tagline: '普照众人，少求回报。',
      keywords: ['热情', '表达', '乐观'],
      essence:
        '丙火是正午的太阳：明亮、敞开、让人无法忽视。丙火日主的人往往一进门就能带动气氛。你希望事情是看得见的、真诚的、可以分享的。',
      atBest: '大方、会鼓励人，能带来动力，让人觉得被接纳。说话直接、表里一致。',
      underPressure: '阳光也会灼人。你可能承诺过多、催得太急，或在付出没被看见时感到受伤。',
      inLove: '心是敞开的，爱就会表达出来。你需要温暖的回应，也需要一个能对你说真话、又不让你黯淡的人。',
      atWork: '天生适合领导、教学、表演、销售或开拓新事物。封闭、沉闷的工作环境会很快耗尽你。',
      growthEdge: '休息也是发光的一部分。放慢节奏，温度才能持久。',
    },
  },
  {
    stem: '丁',
    slug: 'ding-fire',
    pinyin: 'Dīng',
    element: 'fire',
    polarity: 'yin',
    combinesWith: '壬',
    en: {
      title: 'Yin Fire',
      image: 'The Candle Flame',
      tagline: 'A small light that makes the dark feel safe.',
      keywords: ['Thoughtful', 'Devoted', 'Insightful'],
      essence:
        'Ding is candlelight, lamplight, the glow of a hearth. Its fire is focused rather than broad. A Ding Day Master often sees into people and ideas, and cares deeply about a few things rather than lightly about many.',
      atBest:
        'Perceptive, loyal and quietly inspiring. You make people feel understood, and your focus turns ideas into craft.',
      underPressure:
        'A flame flickers in the wind. You may become anxious, overthink, or burn yourself down caring for others.',
      inLove:
        'Deeply devoted and emotionally attuned. You need gentleness and consistency; sudden coldness feels like a draught on the flame.',
      atWork:
        'Strong in research, writing, counselling, craft, strategy and any role that rewards depth. Noisy, scattered environments wear you out.',
      growthEdge:
        'Protect your flame. Saying no is how the light stays steady.',
    },
    zh: {
      title: '丁火',
      image: '烛火灯光',
      tagline: '一盏小灯，让黑暗变得安心。',
      keywords: ['细腻', '专一', '洞察'],
      essence:
        '丁火是烛光、灯火、炉边的暖光，它的火是聚焦的而不是铺开的。丁火日主常能看透人和事，宁愿深深在乎少数东西，也不轻轻在乎很多。',
      atBest: '敏锐、忠诚、安静地给人启发。你让别人觉得被理解，你的专注能把想法打磨成手艺。',
      underPressure: '风一吹，火就晃。你可能焦虑、想太多，或为了照顾别人把自己烧尽。',
      inLove: '深情专一，情绪感知力强。你需要温柔和稳定；突然的冷淡像一阵风吹向火苗。',
      atWork: '适合研究、写作、咨询、手艺、策略，以及一切重视深度的角色。嘈杂、分散的环境让你疲惫。',
      growthEdge: '护住你的火。学会拒绝，光才能稳定。',
    },
  },
  {
    stem: '戊',
    slug: 'wu-earth',
    pinyin: 'Wù',
    element: 'earth',
    polarity: 'yang',
    combinesWith: '癸',
    en: {
      title: 'Yang Earth',
      image: 'The Mountain',
      tagline: 'Unmoved by weather, a place others can stand on.',
      keywords: ['Steady', 'Trustworthy', 'Grounded'],
      essence:
        'Wu is the mountain and the great wall: solid, broad and calm. People with a Wu Day Master often become the fixed point in their family or team. You value loyalty, keep your word and prefer proven ground.',
      atBest:
        'Dependable, patient and protective. Others feel safe with you, and you hold a long view when everyone else panics.',
      underPressure:
        'Mountains do not move. You may resist change for too long, keep feelings locked away, or become heavy and slow when you are hurt.',
      inLove:
        'You love through consistency and keeping promises. You need a partner who values stability, and who gently invites you to say what you feel.',
      atWork:
        'Strong in operations, management, property, finance and anything that needs a steady hand. Chaotic, constantly changing roles unsettle you.',
      growthEdge:
        'Small, regular movement keeps a mountain alive. Try one new thing at a time.',
    },
    zh: {
      title: '戊土',
      image: '高山厚土',
      tagline: '风雨不动，是别人可以站稳的地方。',
      keywords: ['稳重', '可信', '踏实'],
      essence:
        '戊土是高山、是城墙：坚实、宽厚、沉静。戊土日主常常成为家庭或团队里那个固定的支点。你看重忠诚、说到做到，偏爱经过验证的路。',
      atBest: '可靠、耐心、有保护力。别人在你身边觉得安全；大家慌乱时，你能看得长远。',
      underPressure: '山不会动。你可能抗拒改变太久、把情绪锁起来，或受伤后变得沉重迟缓。',
      inLove: '你用稳定和守诺来爱人。你需要一个重视安定的伴侣，也需要对方温柔地邀请你说出感受。',
      atWork: '适合运营、管理、地产、财务，以及一切需要稳手的工作。混乱多变的岗位会让你不安。',
      growthEdge: '规律的小移动让山保持生机。一次只尝试一件新事。',
    },
  },
  {
    stem: '己',
    slug: 'ji-earth',
    pinyin: 'Jǐ',
    element: 'earth',
    polarity: 'yin',
    combinesWith: '甲',
    en: {
      title: 'Yin Earth',
      image: 'The Garden Soil',
      tagline: 'Quietly makes everything around it grow.',
      keywords: ['Nurturing', 'Practical', 'Resourceful'],
      essence:
        'Ji is fertile field soil: soft, receptive and endlessly productive. A Ji Day Master tends to support, organise and cultivate. You often know what people need before they ask.',
      atBest:
        'Caring, practical and adaptable. You turn raw potential into results and make systems run smoothly.',
      underPressure:
        'Soil absorbs everything. You may worry constantly, take on others’ problems, or keep score silently instead of saying what is wrong.',
      inLove:
        'Attentive and loyal, you show love through care in daily life. You need appreciation spoken aloud, and room to be looked after too.',
      atWork:
        'Strong in coordination, education, health and care work, hospitality, project delivery and small business. Roles with no visible result frustrate you.',
      growthEdge:
        'Tend your own field first. Your needs are also part of the garden.',
    },
    zh: {
      title: '己土',
      image: '田园沃土',
      tagline: '不声不响，让身边的一切生长。',
      keywords: ['滋养', '务实', '周到'],
      essence:
        '己土是肥沃的田土：柔软、包容、生生不息。己土日主擅长支持、整理和培育，常常在别人开口之前就知道对方需要什么。',
      atBest: '体贴、务实、能变通。你能把潜力变成成果，让系统顺畅运转。',
      underPressure: '土会吸收一切。你可能一直担心、揽下别人的问题，或在心里默默记账而不说出口。',
      inLove: '细心忠诚，用日常的照顾表达爱。你需要被说出口的感谢，也需要被照顾的空间。',
      atWork: '适合协调、教育、健康照护、服务业、项目交付和小生意。看不到成果的岗位会让你沮丧。',
      growthEdge: '先照料好自己的田。你的需要也是这片园子的一部分。',
    },
  },
  {
    stem: '庚',
    slug: 'geng-metal',
    pinyin: 'Gēng',
    element: 'metal',
    polarity: 'yang',
    combinesWith: '乙',
    en: {
      title: 'Yang Metal',
      image: 'The Sword',
      tagline: 'Cuts through hesitation, and keeps its word.',
      keywords: ['Decisive', 'Loyal', 'Courageous'],
      essence:
        'Geng is raw iron and the forged blade: strong, direct and built for action. People with a Geng Day Master tend to value justice, speed and clarity. You would rather face a problem than talk around it.',
      atBest:
        'Brave, honest and fiercely loyal. You make hard calls, protect your people and finish what you start.',
      underPressure:
        'A blade can wound. You may become blunt, combative or impatient, and win the argument while losing the relationship.',
      inLove:
        'Committed and protective once you choose someone. You need directness in return, and a partner who can soften you without fighting you.',
      atWork:
        'Strong in crisis roles, engineering, law, security, surgery, sport and turnaround work. Vague goals and endless meetings frustrate you.',
      growthEdge:
        'Sharpness is a tool, not a temperament. Choose when to draw it.',
    },
    zh: {
      title: '庚金',
      image: '利剑精钢',
      tagline: '斩断犹豫，一诺千金。',
      keywords: ['果断', '义气', '勇敢'],
      essence:
        '庚金是原铁，也是锻好的剑：坚硬、直接、为行动而生。庚金日主往往看重公道、速度和清楚。与其绕着问题说话，你宁愿正面解决。',
      atBest: '勇敢、坦诚、极讲义气。你能做艰难的决定，保护自己人，有始有终。',
      underPressure: '剑也会伤人。你可能变得生硬、好斗、急躁，赢了道理却输了关系。',
      inLove: '一旦认定就会投入并保护对方。你需要同样直接的回应，和一个能让你柔软下来而不是跟你对抗的人。',
      atWork: '适合危机处理、工程、法律、安全、医疗外科、体育和扭转局面的工作。目标模糊、会议没完没了会让你烦躁。',
      growthEdge: '锋利是工具，不是脾气。自己决定何时出鞘。',
    },
  },
  {
    stem: '辛',
    slug: 'xin-metal',
    pinyin: 'Xīn',
    element: 'metal',
    polarity: 'yin',
    combinesWith: '丙',
    en: {
      title: 'Yin Metal',
      image: 'The Jewel',
      tagline: 'Refined by pressure, and worth the wait.',
      keywords: ['Discerning', 'Elegant', 'Precise'],
      essence:
        'Xin is the gemstone and fine jewellery: polished, precise and quietly valuable. A Xin Day Master often has a strong eye for quality and detail. You care about how things are done, not just whether they get done.',
      atBest:
        'Refined, articulate and principled. You raise standards and notice beauty and flaws others cannot see.',
      underPressure:
        'Jewels scratch. You may become perfectionistic, sensitive to criticism or quietly critical of everyone around you.',
      inLove:
        'Selective and sincere, you offer love that is thoughtful and particular. You need to feel valued for who you are, and gentleness when you are hurt.',
      atWork:
        'Strong in design, finance, editing, quality, beauty, luxury, data and specialist craft. Sloppy environments wear down your patience.',
      growthEdge:
        'Good enough is sometimes beautiful. Let a finished thing shine before it is perfect.',
    },
    zh: {
      title: '辛金',
      image: '珠玉宝石',
      tagline: '越磨越亮，值得等待。',
      keywords: ['眼光', '精致', '严谨'],
      essence:
        '辛金是宝石、是首饰：打磨过、精准、安静而贵重。辛金日主常对品质和细节有很强的眼光。你在意事情怎么做好，而不只是做没做完。',
      atBest: '讲究、表达清晰、有原则。你会拉高标准，看见别人看不见的美与瑕疵。',
      underPressure: '宝石也怕划伤。你可能追求完美、对批评敏感，或在心里挑剔身边每一个人。',
      inLove: '挑剔而真诚，你给出的爱用心而具体。你需要因为你本身被珍视，受伤时需要温柔。',
      atWork: '适合设计、金融、编辑、品控、美业、奢侈品、数据和专业手艺。马虎的环境会磨掉你的耐心。',
      growthEdge: '「够好」有时就是美。让作品先完成、先发光，再追求完美。',
    },
  },
  {
    stem: '壬',
    slug: 'ren-water',
    pinyin: 'Rén',
    element: 'water',
    polarity: 'yang',
    combinesWith: '丁',
    en: {
      title: 'Yang Water',
      image: 'The Great River',
      tagline: 'Always moving, always finding the sea.',
      keywords: ['Curious', 'Bold', 'Visionary'],
      essence:
        'Ren is the great river and the open ocean: vast, moving and full of force. People with a Ren Day Master tend to think big, move fast and need freedom. You learn by going, seeing and connecting ideas across worlds.',
      atBest:
        'Intelligent, adventurous and generous. You see the whole picture, adapt fast and carry others along with your momentum.',
      underPressure:
        'A flood has no banks. You may become restless, scattered or reckless, or leave before a hard conversation happens.',
      inLove:
        'Exciting and open-minded, you need a partner who gives you room to roam and is still there when you return. Depth comes when you choose to stay.',
      atWork:
        'Strong in strategy, travel, trade, media, technology, entrepreneurship and anything international. Micromanagement feels like a dam.',
      growthEdge:
        'Rivers need banks. A little structure lets your energy reach the sea.',
    },
    zh: {
      title: '壬水',
      image: '江河大海',
      tagline: '一直流动，终归大海。',
      keywords: ['好奇', '大胆', '远见'],
      essence:
        '壬水是大江大河、是开阔的海：广阔、流动、充满力量。壬水日主往往想得大、动得快、需要自由。你靠出发、看见和打通不同领域来学习。',
      atBest: '聪明、爱冒险、大方。你能看见全局、迅速适应，用自己的势头带动别人。',
      underPressure: '洪水没有堤岸。你可能焦躁、分散、冲动，或在艰难的对话发生前就先离开。',
      inLove: '有趣、心胸开阔，你需要一个给你空间、又在你回来时依然在的人。当你选择停留，深度才会出现。',
      atWork: '适合战略、旅行、贸易、媒体、科技、创业和一切国际化的工作。被事无巨细地管着就像被筑了坝。',
      growthEdge: '江河需要堤岸。一点结构，能让你的能量真正流到海。',
    },
  },
  {
    stem: '癸',
    slug: 'gui-water',
    pinyin: 'Guǐ',
    element: 'water',
    polarity: 'yin',
    combinesWith: '戊',
    en: {
      title: 'Yin Water',
      image: 'The Morning Dew',
      tagline: 'Gentle as rain, and it reaches every root.',
      keywords: ['Intuitive', 'Imaginative', 'Empathetic'],
      essence:
        'Gui is rain, mist and dew: quiet, pervasive and life-giving. A Gui Day Master tends to sense what is unspoken. Your intelligence is subtle and imaginative, and you often work best behind the scenes.',
      atBest:
        'Empathetic, wise and creative. You understand people deeply and find gentle routes through problems.',
      underPressure:
        'Mist can hide the path. You may withdraw, become moody or uncertain, or keep your real feelings so private that no one can help.',
      inLove:
        'Romantic and deeply sensitive. You need emotional safety and patience, and a partner who notices when you have gone quiet.',
      atWork:
        'Strong in research, psychology, writing, art, healing, planning and analysis. Harsh, high-conflict environments drain you.',
      growthEdge:
        'Let a few people see the weather inside. Being known is a kind of rain too.',
    },
    zh: {
      title: '癸水',
      image: '雨露晨雾',
      tagline: '温柔如雨，润泽每一条根。',
      keywords: ['直觉', '想象', '共情'],
      essence:
        '癸水是雨、是雾、是露：安静、无所不至、滋养生命。癸水日主常能感知没说出口的东西。你的聪明是细腻而有想象力的，常常在幕后发挥得最好。',
      atBest: '善解人意、有智慧、有创造力。你能深刻地理解人，用温和的方式化解问题。',
      underPressure: '雾会遮住路。你可能退缩、情绪起伏、犹豫不定，或把真实感受藏得太深，让人无从帮你。',
      inLove: '浪漫而敏感。你需要情感上的安全感和耐心，以及一个能察觉你突然安静下来的伴侣。',
      atWork: '适合研究、心理、写作、艺术、疗愈、规划和分析。严厉、冲突多的环境会耗尽你。',
      growthEdge: '让少数人看见你心里的天气。被了解，也是一种滋润。',
    },
  },
];

export const ELEMENT_META: Record<
  Element,
  { en: string; zh: string; color: string; soft: string; glyph: string }
> = {
  wood: { en: 'Wood', zh: '木', color: '#3f6b4b', soft: '#e3ebdf', glyph: '木' },
  fire: { en: 'Fire', zh: '火', color: '#b23a2b', soft: '#f5e0d8', glyph: '火' },
  earth: { en: 'Earth', zh: '土', color: '#a0762f', soft: '#f1e6cf', glyph: '土' },
  metal: { en: 'Metal', zh: '金', color: '#5c6672', soft: '#e4e7ea', glyph: '金' },
  water: { en: 'Water', zh: '水', color: '#2f4f6b', soft: '#dde5ec', glyph: '水' },
};

export function dayMasterByStem(stem: string) {
  return DAY_MASTERS.find((item) => item.stem === stem);
}

export function dayMasterBySlug(slug: string) {
  return DAY_MASTERS.find((item) => item.slug === slug);
}
