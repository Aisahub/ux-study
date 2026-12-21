import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { ExternalLink } from '../external-link'
import { SideNav, SideNavBar, type SideNavGroup } from '../side-nav'
import { COPY } from './copy'
import { QuestionSet, type QuestionLabels, type ShownQuestion } from './question-set'
import { requireSession } from '@/lib/auth'
import { stageOf } from '@/lib/content'
import { isLanguage } from '@/lib/language'
import {
  drawReview,
  psychologyCourse,
  sectionStages,
  type PsychologyArticle,
  type PsychologyQuestion,
} from '@/lib/psychology'
import { content } from '@/lib/server-content'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  return { title: COPY[isLanguage(lang) ? lang : 'en'].title }
}

/**
 * UX 심리학: a self-study reading course over NN/g articles in sections,
 * two questions per article and three review questions per section from
 * section 1 on. Each section says under its heading which UX Practice Stage
 * and Competencies it explains the psychology behind, and each of those
 * Competency pages links back here. Moved here on 2026-12-20 from the artifact page Chloe
 * had built (ADR-0013, ADR-0014).
 *
 * It is beside the programme, not part of it: no score, no stored answer, no
 * effect on Stage progress or Completion. The review questions are drawn on
 * the server per request, so every visit draws afresh and nothing about a
 * reader is kept.
 *
 * Korean only for now (ADR-0013). `/en/psychology` shows the same Korean
 * course with English chrome and a notice saying so; every Korean block
 * carries `lang="ko"` so a screen reader reads it in the right voice.
 */
export default async function Psychology({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!isLanguage(lang)) notFound()
  await requireSession(lang)
  const copy = COPY[lang]

  const byId = new Map<string, { question: PsychologyQuestion; article: PsychologyArticle }>()
  for (const section of psychologyCourse) {
    for (const article of section.articles) {
      for (const question of article.questions) byId.set(question.id, { question, article })
    }
  }
  const review = drawReview()
  const articleCount = psychologyCourse.reduce((n, section) => n + section.articles.length, 0)
  const competencyName = new Map(content.competencies.map((competency) => [competency.slug, competency.name[lang]]))

  const labels: QuestionLabels = {
    concept: copy.concept,
    application: copy.application,
    reviewFrom: copy.reviewFrom,
    correct: copy.correct,
    wrong: copy.wrong,
    picked: copy.picked,
    answer: copy.answer,
    evidence: copy.evidence('{section}'),
    answered: copy.answered('{done}', '{all}'),
    allAnswered: copy.allAnswered,
  }

  // The evidence links to the article, at the section the answer rests on: a
  // text fragment of that section's heading, only the heading's own words and
  // only while it is short. A long heading, or the introduction (written in
  // Korean, so not in the article), links the article itself. A browser that
  // cannot find a fragment opens the article at the top.
  const evidenceHref = (url: string, heading: string) =>
    /^[\x20-\x7e]{1,40}$/.test(heading) ? `${url}#:~:text=${encodeURIComponent(heading)}` : url

  const shown = (
    key: string,
    question: PsychologyQuestion,
    url: string,
    order = [0, 1, 2, 3],
    from?: ShownQuestion['from'],
  ): ShownQuestion => ({
    key,
    kind: question.kind,
    stem: question.stem,
    options: order.map((i) => question.options[i]),
    right: order.indexOf(question.answer),
    explanation: question.explanation,
    evidence: question.evidence,
    evidenceHref: evidenceHref(url, question.evidence),
    from,
  })

  const toc: SideNavGroup[] = [
    {
      id: 'sections',
      items: psychologyCourse.map((section) => ({
        id: `s${section.id}`,
        num: String(section.id),
        label: section.name,
      })),
    },
  ]

  return (
    <main className="mx-auto w-full max-w-[720px] wide:grid wide:max-w-[1000px] wide:grid-cols-[240px_minmax(0,720px)] wide:gap-10">
      <SideNav groups={toc} label={copy.tocLabel} heading={copy.toc} lang="ko" />

      <div className="min-w-0 px-0.5">
        <h1 className="px-1.5 pt-1 font-serif text-headline-lg font-bold text-ink sm:text-display">{copy.heading}</h1>

        <div className="mt-inset rounded-card bg-surface p-5 shadow-card sm:p-card">
          {copy.intro(articleCount, psychologyCourse.length).map((paragraph, i) => (
            <p key={i} className={`max-w-measure text-body text-ink ${i > 0 ? 'mt-sibling' : ''}`}>
              {paragraph}
            </p>
          ))}
          {copy.notice && <p className="mt-sibling max-w-measure text-body font-bold text-ink">{copy.notice}</p>}
        </div>

        <div className="sticky top-[calc(var(--hdr)+8px)] z-10 mt-sibling wide:hidden">
          <SideNavBar groups={toc} label={copy.tocLabel} heading={copy.toc} lang="ko" offset={100} />
        </div>

        {/* `scroll-padding-top` on the root already clears the header and the
            board's 14px; below `wide` a section also clears the 목차 pill. */}
        {psychologyCourse.map((section) => (
          <section key={section.id} id={`s${section.id}`} className="scroll-mt-16 wide:scroll-mt-0">
            <header className="mt-11 mb-sibling grid grid-cols-[34px_minmax(0,1fr)] items-baseline px-1.5 sm:mt-14 sm:grid-cols-[44px_minmax(0,1fr)]">
              <span aria-hidden className="font-serif text-headline-lg text-ink-2">
                {section.id}
              </span>
              <h2 lang="ko" className="font-serif text-headline-lg font-bold text-ink">
                <span className="sr-only">{copy.sectionPrefix(section.id)}</span>
                {section.name}
              </h2>
              {/* The Stages this section supports, and under each the
                  Competencies, linked: the way back from the psychology to
                  the practice it explains. */}
              <div className="col-start-2 mt-1.5 grid gap-0.5 text-body-sm">
                {sectionStages(section, (slug) => stageOf(content.config, slug)).map((stage) => (
                  <p key={stage}>
                    <Link href={`/${lang}/learn#stage-${stage}`} className="font-bold text-oxblood">
                      {copy.supports(stage)}
                    </Link>{' '}
                    {section.competencies
                      .filter((slug) => stageOf(content.config, slug) === stage)
                      .map((slug, i) => (
                        <span key={slug}>
                          {i > 0 && ', '}
                          <Link href={`/${lang}/learn/${slug}`} className="font-bold text-oxblood">
                            {competencyName.get(slug) ?? slug}
                          </Link>
                        </span>
                      ))}
                  </p>
                ))}
              </div>
            </header>

            <div className="flex flex-col gap-sibling">
              {section.articles.map((article) => (
                <article
                  key={article.n}
                  id={`a${article.n}`}
                  className="scroll-mt-16 rounded-card bg-surface p-5 shadow-card sm:p-card wide:scroll-mt-0"
                >
                  <div className="mb-2.5 flex flex-wrap items-center gap-2.5">
                    <span className="chip-sunk">
                      {copy.article} <b className="text-oxblood">{article.n}</b>
                    </span>
                    <span className="chip-sunk">
                      {copy.minutes(article.minutes)[0]}
                      <b className="text-oxblood">{copy.minutes(article.minutes)[1]}</b>
                      {copy.minutes(article.minutes)[2]}
                    </span>
                  </div>
                  <h3 className="font-serif text-headline font-bold">
                    <ExternalLink
                      href={article.url}
                      lang={lang}
                      arrow={false}
                      className="text-ink underline decoration-khaki decoration-1 underline-offset-[5px]"
                    >
                      <span lang="en">{article.title}</span>{' '}
                      <span aria-hidden className="font-sans text-body text-oxblood">
                        ↗
                      </span>
                    </ExternalLink>
                  </h3>
                  <p lang="ko" className="mt-sibling max-w-measure text-body text-ink">
                    {article.summary}
                  </p>
                  <QuestionSet
                    toggle={copy.checks(article.questions.length)}
                    questions={article.questions.map((question) => shown(question.id, question, article.url))}
                    labels={labels}
                    lang={lang}
                  />
                </article>
              ))}

              {review[section.id] && (
                <div className="rounded-card bg-surface p-5 shadow-card sm:p-card">
                  <h3 className="font-serif text-headline font-bold">{copy.reviewHeading}</h3>
                  <p className="mt-1.5 max-w-measure text-body-sm text-ink-2">{copy.reviewIntro}</p>
                  <QuestionSet
                    toggle={copy.reviewToggle(review[section.id].length)}
                    questions={review[section.id].map((pick, i) => {
                      const { question, article } = byId.get(pick.id)!
                      return shown(`r${section.id}-${i}`, question, article.url, pick.order, {
                        text: `${article.n}. ${article.title}`,
                        href: `#a${article.n}`,
                      })
                    })}
                    labels={labels}
                    lang={lang}
                  />
                </div>
              )}
            </div>
          </section>
        ))}

        <div className="mt-12 rounded-card bg-surface p-5 text-body-sm text-ink-2 shadow-card sm:p-card">
          <p className="max-w-measure">
            {copy.footer[0]}
            <ExternalLink href="https://www.nngroup.com/topic/psychology-and-ux/" lang={lang} className="font-bold text-oxblood">
              {copy.footer[1]}
            </ExternalLink>
            {copy.footer[2]}
          </p>
        </div>
      </div>
    </main>
  )
}
