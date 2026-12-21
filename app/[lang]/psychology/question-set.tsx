'use client'

import { useState } from 'react'

import type { Language } from '@/lib/language'

import { ExternalLink } from '../external-link'

export interface ShownQuestion {
  /** Unique on the page: a review block shows the same question under another key. */
  key: string
  kind: 'concept' | 'application'
  stem: string
  /** In the order shown. */
  options: string[]
  /** Index of the right option, in the order shown. */
  right: number
  explanation: string
  evidence: string
  /** The article's address, pointed at the evidence section where that stays short. */
  evidenceHref: string
  /** For a review question: the article it comes from, and its card on this page. */
  from?: { text: string; href: string }
}

export interface QuestionLabels {
  concept: string
  application: string
  reviewFrom: string
  correct: string
  wrong: string
  picked: string
  answer: string
  evidence: string
  answered: string
  allAnswered: string
}

/**
 * One article's questions, or one review block, folded into a toggle.
 *
 * The answer is immediate and final: choosing an option locks the question
 * and shows the verdict the Gate Quiz uses, a filled oxblood dot for right and
 * a hollow blue-grey ring for wrong, each with its word, then the right
 * answer, why, and the article section it rests on. Nothing is scored or
 * stored (ADR-0013); a reload starts clean.
 *
 * The labels arrive formatted except two, which need the count: `answered`
 * holds `{done}` and `{all}`, `evidence` holds `{section}`.
 */
export function QuestionSet({
  toggle,
  questions,
  labels,
  lang,
}: {
  toggle: string
  questions: ShownQuestion[]
  labels: QuestionLabels
  lang: Language
}) {
  const [picked, setPicked] = useState<Record<string, number>>({})
  const done = questions.filter((question) => question.key in picked).length
  const status =
    done === 0
      ? ''
      : done === questions.length
        ? labels.allAnswered
        : labels.answered.replace('{done}', String(done)).replace('{all}', String(questions.length))

  return (
    <details className="group mt-inset">
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 rounded-full bg-sunk px-5 text-body leading-[1.3] font-bold [&::-webkit-details-marker]:hidden">
        <span className="flex-1">{toggle}</span>
        <span className="text-body-sm font-normal text-ink-2">{status}</span>
        <svg
          viewBox="0 0 12 12"
          aria-hidden
          className="size-3 shrink-0 fill-none stroke-current stroke-[1.6] transition-transform duration-120 [stroke-linecap:round] [stroke-linejoin:round] group-open:rotate-180 motion-reduce:transition-none"
        >
          <path d="M2.5 4.5 6 8l3.5-3.5" />
        </svg>
      </summary>

      {questions.map((question, index) => {
        const choice = picked[question.key]
        const answered = choice !== undefined
        const ok = choice === question.right
        return (
          <div
            key={question.key}
            className={`mt-inset ${index > 0 ? 'border-t border-khaki/40 pt-inset' : ''}`}
          >
            <p className="text-label font-bold text-ink-2">
              {question.from ? (
                <>
                  {labels.reviewFrom},{' '}
                  <a href={question.from.href} lang="ko" className="text-oxblood">
                    {question.from.text}
                  </a>
                </>
              ) : question.kind === 'concept' ? (
                labels.concept
              ) : (
                labels.application
              )}
            </p>
            <p id={`${question.key}-stem`} lang="ko" className="mt-1.5 max-w-measure text-title font-bold">
              {question.stem}
            </p>
            <fieldset aria-labelledby={`${question.key}-stem`} lang="ko" className="mt-sibling grid gap-2.5">
              {question.options.map((option, i) => (
                <label
                  key={i}
                  className={`flex items-start gap-sibling rounded-badge bg-sunk p-[17px] has-checked:shadow-[inset_0_0_0_2px_var(--oxblood)] ${
                    answered ? 'cursor-default' : 'cursor-pointer'
                  }`}
                >
                  <input
                    type="radio"
                    name={question.key}
                    checked={choice === i}
                    disabled={answered}
                    onChange={() => setPicked((was) => ({ ...was, [question.key]: i }))}
                    className="mt-[3px] size-[17px] shrink-0 accent-oxblood"
                  />
                  <span className="text-title font-bold">{option}</span>
                </label>
              ))}
            </fieldset>

            {answered && (
              <div role="status" className="mt-sibling grid grid-cols-[14px_minmax(0,1fr)] items-start gap-sibling">
                {/* The Gate Quiz verdict's two marks, meaning the same thing
                    here; the word beside each carries the state too. */}
                <i
                  aria-hidden
                  className={`mt-[3px] size-[14px] rounded-full ${
                    ok ? 'bg-oxblood' : 'shadow-[inset_0_0_0_2.5px_var(--blue-grey)]'
                  }`}
                />
                <div className="max-w-measure">
                  <p className="text-label font-bold text-ink-2">{ok ? labels.correct : labels.wrong}</p>
                  {!ok && (
                    <p className="mt-1 text-body-sm text-ink-2">
                      {labels.picked}: <span lang="ko">{question.options[choice]}</span>
                    </p>
                  )}
                  <p className="mt-1 text-body-sm">
                    <b>
                      {labels.answer}: <span lang="ko">{question.options[question.right]}</span>
                    </b>
                    <span lang="ko" className="mt-1 block text-ink-2">
                      {question.explanation}
                    </span>
                  </p>
                  <p className="mt-2.5 text-body-sm text-ink-2">
                    {labels.evidence.split('{section}')[0]}
                    <ExternalLink href={question.evidenceHref} lang={lang} className="font-bold text-oxblood">
                      <span lang="en">{question.evidence}</span>
                    </ExternalLink>
                    {labels.evidence.split('{section}')[1]}
                  </p>
                </div>
              </div>
            )}
          </div>
        )
      })}
    </details>
  )
}
