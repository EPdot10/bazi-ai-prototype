import { Solar } from 'lunar-javascript';

import {
  branchClashes,
  branchCombinations,
  stemElements,
  tenGod,
} from '@/lib/bazi/calculate';

type Locale = 'en' | 'zh';

interface GodCopy {
  theme: string;
  focus: string;
  watch: string;
}

/** Original copy: how a day's stem tends to feel relative to the Day Master. */
const TEN_GOD_DAY: Record<string, { en: GodCopy; zh: GodCopy; key: string }> = {
  比肩: {
    key: 'companion',
    en: {
      theme: 'A day of peers',
      focus: 'Work alongside someone at your level. Shared effort moves faster today.',
      watch: 'Comparing yourself to others. Keep your own scoreboard.',
    },
    zh: {
      theme: '同伴之日',
      focus: '和水平相当的人并肩做事，今天合力推进更快。',
      watch: '不要和别人比较，按自己的节奏计分。',
    },
  },
  劫财: {
    key: 'rival',
    en: {
      theme: 'A competitive current',
      focus: 'Use the extra drive for a bold push on something you own.',
      watch: 'Impulse spending, lending, or splitting credit unclearly.',
    },
    zh: {
      theme: '竞争的气流',
      focus: '把多出来的冲劲用在你自己负责的事情上，大胆推进一步。',
      watch: '冲动消费、借钱给人，或分功不清。',
    },
  },
  食神: {
    key: 'output',
    en: {
      theme: 'A day for enjoyment and making',
      focus: 'Create, cook, write, share. Ease and pleasure are productive today.',
      watch: 'Comfort turning into procrastination.',
    },
    zh: {
      theme: '享受与创作之日',
      focus: '做点东西：写、画、下厨、分享。今天轻松和愉悦本身就有产出。',
      watch: '舒服过头变成拖延。',
    },
  },
  伤官: {
    key: 'expression',
    en: {
      theme: 'A sharp, expressive day',
      focus: 'Pitch the idea, fix what is broken, say the honest thing well.',
      watch: 'Sounding right but landing harshly, especially with people in charge.',
    },
    zh: {
      theme: '锋芒外露之日',
      focus: '适合提出想法、修正问题，把真话说得漂亮。',
      watch: '道理对了却语气太冲，尤其是对上级或长辈。',
    },
  },
  偏财: {
    key: 'opportunity',
    en: {
      theme: 'Openings appear',
      focus: 'Say yes to a conversation or invitation outside your usual circle.',
      watch: 'Spreading yourself too thin across too many offers.',
    },
    zh: {
      theme: '机会出现',
      focus: '对圈子以外的邀约或对话说「好」。',
      watch: '机会太多、精力分得太散。',
    },
  },
  正财: {
    key: 'resources',
    en: {
      theme: 'A practical, steady day',
      focus: 'Admin, budgets, finishing tasks. Reliable effort pays off.',
      watch: 'Getting so busy with chores that you skip what matters.',
    },
    zh: {
      theme: '务实稳定之日',
      focus: '适合处理杂务、预算和收尾工作，踏实的付出会有回报。',
      watch: '忙于琐事，忘了真正重要的事。',
    },
  },
  七杀: {
    key: 'pressure',
    en: {
      theme: 'Pressure with purpose',
      focus: 'Tackle the hardest task first. You have more courage than you think.',
      watch: 'Stress turning into snapping at people. Build in a pause.',
    },
    zh: {
      theme: '有方向的压力',
      focus: '先做最难的那件事，你比自己以为的更有勇气。',
      watch: '压力变成对人发火，给自己留一个暂停。',
    },
  },
  正官: {
    key: 'structure',
    en: {
      theme: 'A day for order and trust',
      focus: 'Keep commitments, follow process, show up on time. Reputation grows quietly.',
      watch: 'Being so correct that you become rigid.',
    },
    zh: {
      theme: '秩序与信任之日',
      focus: '守约、按流程、准时到场，名声会悄悄累积。',
      watch: '太讲规矩以至于变得死板。',
    },
  },
  偏印: {
    key: 'insight',
    en: {
      theme: 'An unusual, inward day',
      focus: 'Research, reflect, learn something niche. Intuition is sharp.',
      watch: 'Withdrawing so far that you miss messages or people.',
    },
    zh: {
      theme: '独特而内省的一天',
      focus: '适合研究、沉思、学点冷门的东西，直觉敏锐。',
      watch: '退得太远，错过了消息或身边的人。',
    },
  },
  正印: {
    key: 'support',
    en: {
      theme: 'A supported day',
      focus: 'Ask for help, see a mentor, rest well. Support arrives when you let it.',
      watch: 'Waiting for permission instead of starting.',
    },
    zh: {
      theme: '被支持的一天',
      focus: '开口求助、见见前辈、好好休息，让支持进来。',
      watch: '一直等人点头，迟迟不开始。',
    },
  },
};

/** Everyday almanac activities. Funeral and specialist rites are omitted. */
const ALMANAC_TERMS: Record<string, string> = {
  出行: 'Travel',
  嫁娶: 'Weddings',
  入宅: 'Moving in',
  移徙: 'Moving house',
  开市: 'Opening a business',
  交易: 'Deals and trades',
  立券: 'Signing contracts',
  纳财: 'Receiving payments',
  会亲友: 'Seeing family and friends',
  订盟: 'Making agreements',
  纳采: 'Engagement gifts',
  祭祀: 'Honouring ancestors',
  祈福: 'Making wishes',
  修造: 'Renovation',
  动土: 'Breaking ground',
  扫舍: 'Deep cleaning',
  沐浴: 'Bathing and self-care',
  理发: 'Haircuts',
  栽种: 'Planting',
  入学: 'Starting studies',
  习艺: 'Learning a skill',
  裁衣: 'Making clothes',
  安床: 'Setting up a bed',
  解除: 'Clearing out',
  开仓: 'Opening stores',
  出火: 'Moving the kitchen',
  上梁: 'Raising beams',
  竖柱: 'Building work',
  求财: 'Seeking income',
};

const elementGenerates: Record<string, string> = {
  wood: 'fire',
  fire: 'earth',
  earth: 'metal',
  metal: 'water',
  water: 'wood',
};

export interface TodayInput {
  /** YYYY-MM-DD in the viewer's local calendar. */
  date: string;
  dayMaster?: string;
  dayBranch?: string;
  locale: Locale;
}

export function buildToday(input: TodayInput) {
  const [year, month, day] = input.date.split('-').map(Number);
  const lunar = Solar.fromYmd(year, month, day).getLunar();
  const dayPillar = lunar.getDayInGanZhi() as string;
  const dayStem = dayPillar[0];
  const dayBranchToday = dayPillar[1];
  const prevTerm = lunar.getPrevJieQi();
  const nextTerm = lunar.getNextJieQi();
  const yi = (lunar.getDayYi() as string[]).filter((term) => term in ALMANAC_TERMS);
  const ji = (lunar.getDayJi() as string[]).filter((term) => term in ALMANAC_TERMS);
  const zh = input.locale === 'zh';

  const almanac = {
    dayPillar,
    lunarDate: `${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`,
    yearPillar: lunar.getYearInGanZhiByLiChun() as string,
    monthPillar: lunar.getMonthInGanZhiExact() as string,
    solarTerm: {
      current: prevTerm.getName() as string,
      currentDate: prevTerm.getSolar().toYmd() as string,
      next: nextTerm.getName() as string,
      nextDate: nextTerm.getSolar().toYmd() as string,
    },
    good: yi.slice(0, 5).map((term) => (zh ? term : ALMANAC_TERMS[term])),
    avoid: ji.slice(0, 4).map((term) => (zh ? term : ALMANAC_TERMS[term])),
    dayElement: stemElements[dayStem],
  };

  if (!input.dayMaster || !stemElements[input.dayMaster]) {
    return { almanac, personal: null };
  }

  const god = tenGod(input.dayMaster, dayStem);
  const copy = TEN_GOD_DAY[god];
  const mine = stemElements[input.dayMaster];
  const todays = stemElements[dayStem];
  let energy: 'boost' | 'steady' | 'spend';
  if (todays === mine || elementGenerates[todays] === mine) energy = 'boost';
  else if (elementGenerates[mine] === todays) energy = 'spend';
  else energy = 'steady';

  let branchNote: string | null = null;
  if (input.dayBranch && branchClashes[input.dayBranch] === dayBranchToday) {
    branchNote = zh
      ? '今日地支与你的日支相冲：计划容易被打乱，重要的事留些余地。'
      : 'Today’s branch clashes with your own day branch. Plans may shift, so leave margin around anything important.';
  } else if (input.dayBranch && branchCombinations[input.dayBranch] === dayBranchToday) {
    branchNote = zh
      ? '今日地支与你的日支相合：适合约人见面、修复关系。'
      : 'Today’s branch combines with your own day branch. A good day to meet someone or mend a connection.';
  }

  return {
    almanac,
    personal: {
      tenGod: god,
      key: copy.key,
      energy,
      ...(zh ? copy.zh : copy.en),
      branchNote,
    },
  };
}
