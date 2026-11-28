'use client';

import { TextPage } from '@/components/text-page';

export default function TermsPage() {
  return (
    <TextPage
      intro={{
        en: 'By using MING you agree to these terms. They are short because the service is simple.',
        zh: '使用 MING 即表示你同意以下条款。服务很简单，所以条款也很短。',
      }}
      sections={{
        en: [
          {
            heading: 'What MING is',
            paragraphs: [
              'MING presents traditional Chinese metaphysics (BaZi, Zi Wei Dou Shu, Six Yao and the almanac) as a tool for reflection, culture and entertainment. It does not predict the future, and nothing on it is scientific, medical, psychological, legal or financial advice.',
              'Do not rely on MING for decisions about health, safety, money, legal matters or other people. If you are struggling, please contact someone you trust or a crisis line such as Lifeline Australia on 13 11 14.',
            ],
          },
          {
            heading: 'AI-written content',
            paragraphs: ['Many interpretations are written by an AI model from calculated chart facts. They can be wrong, generic or inconsistent. Treat them as ideas to consider, not facts.'],
          },
          {
            heading: 'Using it fairly',
            paragraphs: ['Use MING for yourself and for people who are happy to be included. Do not try to overload, scrape or misuse the service, and do not enter other people’s details to harass or profile them.'],
          },
          {
            heading: 'Cost',
            paragraphs: ['MING is free while we test it. If we introduce paid features, prices will be shown clearly in your currency before you pay, with no per-minute charges, and subscriptions will be easy to cancel.'],
          },
          {
            heading: 'Our responsibility',
            paragraphs: ['We provide MING as is and may change or pause it. Nothing in these terms limits your rights under the Australian Consumer Law. Questions: hello@epdotstudio.com.'],
          },
        ],
        zh: [
          {
            heading: 'MING 是什么',
            paragraphs: [
              'MING 把中国传统命理（八字、紫微斗数、六爻和黄历）作为自我反思、文化探索和娱乐的工具。它不能预言未来，所有内容都不是科学、医疗、心理、法律或理财建议。',
              '请不要依赖 MING 做关于健康、安全、金钱、法律或他人的决定。如果你正处在困难中，请联系信任的人或危机热线，例如澳大利亚 Lifeline 13 11 14。',
            ],
          },
          {
            heading: 'AI 生成的内容',
            paragraphs: ['很多解读由 AI 模型根据计算好的命盘数据写成，可能出错、空泛或前后不一致。请把它们当作可以思考的想法，而不是事实。'],
          },
          {
            heading: '合理使用',
            paragraphs: ['请用于你自己，以及愿意被包括在内的人。不要试图刷爆、抓取或滥用服务，也不要用别人的资料去骚扰或调查他人。'],
          },
          {
            heading: '费用',
            paragraphs: ['测试期间 MING 免费。将来如推出付费功能，会在付款前用你的货币清楚标价，不按分钟收费，订阅也可以轻松取消。'],
          },
          {
            heading: '我们的责任',
            paragraphs: ['MING 按现状提供，我们可能会调整或暂停服务。本条款不限制你在《澳大利亚消费者法》下的权利。问题请联系 hello@epdotstudio.com。'],
          },
        ],
      }}
      title={{ en: 'Terms of use', zh: '使用条款' }}
      updated="28 November 2026"
    />
  );
}
