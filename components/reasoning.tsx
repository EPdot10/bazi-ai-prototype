'use client';

import { createContext, useContext } from 'react';

import { glossaryEntry, type GlossaryGroup } from '@/lib/content/glossary';
import type { ReasoningStep, StructuredAnswer } from '@/lib/records';

/** Which system's meaning a tapped term should prefer on this page. */
export const GlossaryScope = createContext<GlossaryGroup[] | undefined>(undefined);
export const useGlossaryScope = () => useContext(GlossaryScope);

export function TermChip({ term, onTerm, tone = 'light' }: { term: string; onTerm?: (term: string) => void; tone?: 'light' | 'dark' }) {
  const scope = useGlossaryScope();
  const known = Boolean(glossaryEntry(term, scope));
  if (!onTerm || !known) {
    return <span className={`font-han rounded-md px-1.5 py-0.5 text-sm ${tone === 'dark' ? 'bg-white/12' : 'bg-[#1f2a44]/6'}`}>{term}</span>;
  }
  return (
    <button
      className={`font-han rounded-md px-1.5 py-0.5 text-sm underline decoration-dotted underline-offset-4 transition-colors ${tone === 'dark' ? 'bg-white/12 hover:bg-white/20' : 'bg-[#c2402f]/8 text-[#8f2b1f] hover:bg-[#c2402f]/15'}`}
      onClick={() => onTerm(term)}
      type="button"
    >
      {term}
    </button>
  );
}

export function ReasoningSteps({ steps, locale, onTerm, onAsk }: { steps: ReasoningStep[]; locale: 'en' | 'zh'; onTerm?: (term: string) => void; onAsk?: (step: ReasoningStep) => void }) {
  const zh = locale === 'zh';
  if (!steps.length) return null;
  return (
    <ol className="space-y-3">
      {steps.map((step, index) => (
        <li className="relative rounded-2xl border border-[#1f2a44]/10 bg-white/50 p-4 pl-11" key={index}>
          <span aria-hidden className="absolute top-4 left-4 grid size-5 place-items-center rounded-full bg-[#1f2a44] text-[11px] font-semibold text-[#f6f8f2]">
            {index + 1}
          </span>
          <dl className="space-y-1.5 text-[0.95rem] leading-7">
            <div>
              <dt className="inline font-semibold text-[#1f2a44]">{zh ? '依据：' : 'Chart fact: '}</dt>
              <dd className="inline text-[#1f2a44]/85">{step.basis}</dd>
            </div>
            {step.rule ? (
              <div>
                <dt className="inline font-semibold text-[#1f2a44]">{zh ? '规则：' : 'Traditional rule: '}</dt>
                <dd className="inline text-[#1f2a44]/80">{step.rule}</dd>
              </div>
            ) : null}
            <div>
              <dt className="inline font-semibold text-[#3f6b4b]">{zh ? '对你：' : 'For you: '}</dt>
              <dd className="inline text-[#1f2a44]/85">{step.meaning}</dd>
            </div>
          </dl>
          {(step.terms.length || onAsk) ? (
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              {step.terms.map((term) => (
                <TermChip key={term} onTerm={onTerm} term={term} />
              ))}
              {onAsk ? (
                <button className="ml-auto text-sm font-medium text-[#c2402f] underline-offset-4 hover:underline" onClick={() => onAsk(step)} type="button">
                  {zh ? '追问这一步' : 'Ask about this'}
                </button>
              ) : null}
            </div>
          ) : null}
        </li>
      ))}
    </ol>
  );
}

export function AnswerView({ answer, locale, onTerm, onFollowUp }: { answer: StructuredAnswer; locale: 'en' | 'zh'; onTerm?: (term: string) => void; onFollowUp?: (q: string) => void }) {
  const zh = locale === 'zh';
  return (
    <div className="space-y-3">
      <p className="font-serif text-[1.15rem] leading-8 text-[#1f2a44]">{answer.answer}</p>
      {answer.reasoning.length ? (
        <details className="group" open>
          <summary className="cursor-pointer text-sm font-semibold text-[#1f2a44]/70">{zh ? '推理过程' : 'How the chart gets there'}</summary>
          <div className="mt-2">
            <ReasoningSteps locale={locale} onTerm={onTerm} steps={answer.reasoning} />
          </div>
        </details>
      ) : null}
      {answer.tryThis ? (
        <p className="border-l-2 border-[#3f6b4b] pl-4 text-[#1f2a44]/85">
          <span className="font-semibold text-[#3f6b4b]">{zh ? '试试：' : 'Try this: '}</span>
          {answer.tryThis}
        </p>
      ) : null}
      {answer.confidence ? <p className="text-sm text-[#1f2a44]/55">{answer.confidence}</p> : null}
      {onFollowUp && answer.followUps.length ? (
        <div className="flex flex-wrap gap-2 pt-1">
          {answer.followUps.map((q) => (
            <button className="rounded-full border border-[#1f2a44]/20 px-3.5 py-1.5 text-left text-sm text-[#1f2a44]/80 hover:border-[#1f2a44]/50" key={q} onClick={() => onFollowUp(q)} type="button">
              {q}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
