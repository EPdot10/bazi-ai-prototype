// Original copy: how the 2027 丁未 (Ding Wei, Fire Goat) year tends to read
// for each Day Master, keyed by the year stem's ten-god relation.

export interface YearCopy {
  headline: string;
  body: string;
  lean: string;
  careful: string;
}

export const YEAR_2027: Record<string, { en: YearCopy; zh: YearCopy }> = {
  伤官: {
    en: {
      headline: 'A year to speak up and remake things',
      body: 'Ding Fire draws out your talent for expression. Ideas want to be shared, rules questioned and old structures improved. Visibility rises, and so does the chance of friction with people in charge.',
      lean: 'Launch the project, publish the work, propose the better way.',
      careful: 'Say hard truths with care, especially to managers, elders and institutions.',
    },
    zh: {
      headline: '敢说敢改的一年',
      body: '丁火引出你的表达力。想法想被说出来，规矩想被质疑，旧的做法想被改进。你会更被看见，也更容易和上级、权威起摩擦。',
      lean: '把项目推出去，把作品发出来，提出更好的做法。',
      careful: '说真话时多一分分寸，尤其是对上级、长辈和机构。',
    },
  },
  食神: {
    en: {
      headline: 'A year of craft, pleasure and ease',
      body: 'The year feeds your gentler creative side. Skills deepen, enjoyment returns and work that comes from genuine interest tends to find its audience.',
      lean: 'Learn a craft, cook, write, build a side project for the joy of it.',
      careful: 'Comfort can drift into coasting. Give the year one clear goal.',
    },
    zh: {
      headline: '手艺、享受与松弛的一年',
      body: '这一年滋养你柔和而有创造力的一面。技能变深，生活的乐趣回来，真正出于兴趣的作品更容易找到欣赏它的人。',
      lean: '学一门手艺，下厨、写作，或为了快乐做一个副业。',
      careful: '舒服容易变成躺平。给这一年定一个清楚的目标。',
    },
  },
  劫财: {
    en: {
      headline: 'Competition sharpens you',
      body: 'Fire meets Fire. Peers, rivals and collaborators are everywhere, which can push you to your best or blur who owns what. Money and credit need clear agreements.',
      lean: 'Team up on something ambitious, with roles and splits written down.',
      careful: 'Lending money, impulsive spending and promises made to keep up with others.',
    },
    zh: {
      headline: '竞争让你更锋利',
      body: '火遇火。同伴、对手和合作者都多起来，可能激发你最好的状态，也可能让「谁负责什么」变得模糊。钱和功劳需要事先说清楚。',
      lean: '和人合作做一件有野心的事，但把分工和分成写下来。',
      careful: '借钱给人、冲动消费，以及为了不输人而许下的承诺。',
    },
  },
  比肩: {
    en: {
      headline: 'Your own year, doubled',
      body: 'The year’s stem is your own. Confidence and independence rise, and you may want to go your own way. Allies who think like you appear, and so do people who want the same thing you do.',
      lean: 'Back yourself on a personal goal. Build a circle of real peers.',
      careful: 'Stubbornness, and going it alone when help is on offer.',
    },
    zh: {
      headline: '属于你自己的一年',
      body: '流年天干就是你自己的天干。自信和独立感上升，你可能想走自己的路。会出现想法相近的同伴，也会出现想要同样东西的人。',
      lean: '为一个个人目标全力以赴，建立真正平等的同伴圈。',
      careful: '固执，以及明明有人帮却硬要自己扛。',
    },
  },
  正印: {
    en: {
      headline: 'Support arrives',
      body: 'Fire warms Earth. Mentors, family, study and qualifications support you this year. It favours learning, recovering and building credentials more than racing ahead.',
      lean: 'Study, certify, find a mentor, move somewhere that feels like home.',
      careful: 'Waiting for permission. Support works best when you also act.',
    },
    zh: {
      headline: '支持来了',
      body: '火生土。今年贵人、家人、学习和资历都在支持你。适合进修、休养和积累底气，而不是一味冲刺。',
      lean: '进修、考证、找一位导师，或者搬到一个更像家的地方。',
      careful: '一直等人点头。支持要配合行动才有用。',
    },
  },
  偏印: {
    en: {
      headline: 'A year for unusual learning',
      body: 'The year sharpens intuition and draws you toward niche knowledge, spiritual interests or unconventional paths. Insight comes in solitude.',
      lean: 'Research, retreats, a specialist skill, therapy or deep reading.',
      careful: 'Withdrawing so far that relationships and income go quiet.',
    },
    zh: {
      headline: '另类学习的一年',
      body: '这一年让直觉更敏锐，把你引向冷门知识、精神层面的兴趣或非主流的道路。独处时更容易有领悟。',
      lean: '做研究、闭关充电、学一项专门技能、心理咨询或深度阅读。',
      careful: '退得太远，让感情和收入都安静下来。',
    },
  },
  正官: {
    en: {
      headline: 'Recognition through responsibility',
      body: 'Fire refines Metal. Structure, titles and commitments come into focus: a promotion, a formal role, a serious relationship. Reputation grows when you deliver steadily.',
      lean: 'Take the formal role, sign the commitment, show reliability.',
      careful: 'Becoming so correct that you lose your edge or your rest.',
    },
    zh: {
      headline: '因担当而被认可',
      body: '火炼金。结构、头衔和承诺变得清晰：升职、正式的角色、认真的关系。踏实地兑现，名声会累积。',
      lean: '接下正式的角色，签下承诺，展现可靠。',
      careful: '太讲规矩，以至于失去锋芒或休息。',
    },
  },
  七杀: {
    en: {
      headline: 'Pressure that forges you',
      body: 'Fire tests Metal directly. Demanding people, deadlines or challenges arrive, and so does the chance to prove real courage. Handled well, this is a breakthrough year.',
      lean: 'Take on the hard thing deliberately, with a plan and allies.',
      careful: 'Overwork, conflict with authority and decisions made in anger.',
    },
    zh: {
      headline: '在压力中成器',
      body: '火直接考验金。严格的人、紧迫的期限或挑战会出现，你也有机会证明真正的勇气。处理得好，是突破的一年。',
      lean: '有计划、有帮手地主动接下难事。',
      careful: '过度劳累、与权威冲突，以及在气头上做决定。',
    },
  },
  正财: {
    en: {
      headline: 'Steady gains, practical choices',
      body: 'Water manages Fire. The year brings tangible resources, practical responsibilities and, for some, committed relationships. Consistent effort is rewarded more than gambles.',
      lean: 'Budget, save, finish what you started, invest in the everyday.',
      careful: 'Letting duty crowd out joy.',
    },
    zh: {
      headline: '稳步收获，务实选择',
      body: '水制火。这一年带来实在的资源和务实的责任，对有些人来说还有认真的关系。持续的努力比冒险更有回报。',
      lean: '做预算、存钱、把开了头的事做完，投资日常生活。',
      careful: '让责任挤掉了快乐。',
    },
  },
  偏财: {
    en: {
      headline: 'Openings from unexpected places',
      body: 'Fire is wealth for Gui Water. Opportunities, contacts and side income appear from outside your usual circle. Social life and travel bring luck.',
      lean: 'Say yes to new circles, trial a side venture, travel.',
      careful: 'Spreading too thin, and spending as fast as it arrives.',
    },
    zh: {
      headline: '机会来自意想不到的地方',
      body: '火是癸水的财。机会、人脉和额外收入会从你平常的圈子以外出现。社交和出行容易带来好运。',
      lean: '对新圈子说「好」，试一个副业，多出门走走。',
      careful: '精力分得太散，钱来得快也花得快。',
    },
  },
};
