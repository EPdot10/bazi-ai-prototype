'use client';

import { AppShell } from '@/components/app-shell';
import { useLocale } from '@/lib/client/store';

export interface TextSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export function TextPage({
  title,
  intro,
  updated,
  sections,
}: {
  title: { en: string; zh: string };
  intro: { en: string; zh: string };
  updated?: string;
  sections: { en: TextSection[]; zh: TextSection[] };
}) {
  const [locale] = useLocale();
  const zh = locale === 'zh';
  return (
    <AppShell>
      <article>
        <h1 className="font-serif text-4xl font-semibold text-[#1f2a44] sm:text-5xl">{title[locale]}</h1>
        {updated ? <p className="mt-2 text-sm text-[#1f2a44]/55">{zh ? `最后更新：${updated}` : `Last updated ${updated}`}</p> : null}
        <p className="mt-5 text-lg leading-8 text-[#1f2a44]/80">{intro[locale]}</p>
        <div className="mt-10 space-y-9">
          {sections[locale].map((section) => (
            <section key={section.heading}>
              <h2 className="font-serif text-2xl font-semibold text-[#1f2a44]">{section.heading}</h2>
              <div className="prose-ming mt-2 text-[#1f2a44]/80">
                {section.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              {section.bullets ? (
                <ul className="mt-3 list-disc space-y-1.5 pl-5 leading-7 text-[#1f2a44]/80">
                  {section.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </div>
      </article>
    </AppShell>
  );
}
