'use client';

import { TextPage } from '@/components/text-page';

export default function WhatIsBaziPage() {
  return (
    <TextPage
      intro={{
        en: 'BaZi (八字, “eight characters”) is a Chinese system that describes a moment in time, usually a birth, using the traditional calendar. It is often called the Four Pillars of Destiny.',
        zh: '八字是一套用传统历法来描述某个时刻（通常是出生时刻）的中国体系，也叫「四柱」。',
      }}
      sections={{
        en: [
          { heading: 'Four pillars, eight characters', paragraphs: ['Your birth year, month, day and hour each become a pillar. Every pillar has two characters: a heavenly stem on top and an earthly branch below. Four pillars times two characters gives the eight characters.'] },
          { heading: 'Stems, branches and the sixty-day cycle', paragraphs: ['There are ten heavenly stems and twelve earthly branches. Paired in order they make a cycle of sixty, used for years, months, days and hours. The twelve branches are also the twelve zodiac animals.'] },
          { heading: 'The five elements', paragraphs: ['Each character belongs to one of five elements: Wood, Fire, Earth, Metal and Water. They feed and check each other in a cycle. Wood feeds Fire, Fire makes Earth, Earth holds Metal, Metal carries Water, and Water feeds Wood. A chart is read through how these elements balance.'] },
          { heading: 'Your Day Master', paragraphs: ['The stem of your birth day is the Day Master, the character that represents you. Everything else in the chart is read in relation to it. That is why MING starts there.'] },
          { heading: 'Why the city and time matter', paragraphs: ['BaZi months change on the 24 solar terms rather than on the 1st, and hours follow local solar time. MING uses your birth city to find the time zone and correct for true solar time. If you do not know your birth time, the hour pillar is simply left out.'] },
          { heading: 'How to think about it', paragraphs: ['BaZi grew from centuries of observing seasons and cycles. We present it as a language for reflection, not a scientific forecast. The most useful question is rarely “is this destiny?” and more often “does this describe me, and what would I do with it?”'] },
        ],
        zh: [
          { heading: '四柱八字', paragraphs: ['出生的年、月、日、时各成一柱。每柱两个字：上面是天干，下面是地支。四柱共八个字，所以叫八字。'] },
          { heading: '天干、地支与六十甲子', paragraphs: ['天干有十个，地支有十二个，依次相配成六十个一循环，用来记年、月、日、时。十二地支也就是十二生肖。'] },
          { heading: '五行', paragraphs: ['每个字都属于木、火、土、金、水之一。五行之间相生相克：木生火、火生土、土生金、金生水、水生木。看八字，主要看五行如何平衡。'] },
          { heading: '日主', paragraphs: ['出生那天的天干叫日主，代表你自己。命盘里其他所有字，都是相对日主来解读的。所以 MING 从日主开始。'] },
          { heading: '为什么要城市和时间', paragraphs: ['八字的月份按二十四节气交替，而不是每月 1 号；时辰按当地的太阳时计算。MING 用出生城市确定时区并换算真太阳时。如果不知道出生时间，就不排时柱。'] },
          { heading: '怎么看待它', paragraphs: ['八字源于几百年来对季节与循环的观察。我们把它当作一种自我反思的语言，而不是科学预测。比起「这是不是命」，更有用的问题往往是「它像不像我？我可以怎么用它？」'] },
        ],
      }}
      title={{ en: 'What is BaZi?', zh: '什么是八字' }}
    />
  );
}
