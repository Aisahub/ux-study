import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { LinkPending } from '@/app/[lang]/pending'
import { requireSession } from '@/lib/auth'
import { competenciesOfStage } from '@/lib/content'
import { isLanguage, type Language } from '@/lib/language'
import {
  capstoneState,
  completionPercent,
  progressFor,
  stageProgress,
  stageStandingIn,
  stageState,
  type QuizStatus,
  type StageState,
} from '@/lib/progress'
import { content } from '@/lib/server-content'

export const dynamic = 'force-dynamic'

const COPY: Record<
  Language,
  {
    heading: string
    /** The first sentence says what UX Practice is for; the second how it ends. */
    intro: [string, string]
    /**
     * Named for the Stage it counts. With three Stages open it is no longer
     * always Stage 1's, and a bar labelled "Stage 1 progress" above somebody's
     * Stage 2 work counts something they closed months ago.
     */
    stageProgress: (stage: number) => string
    /**
     * The Stage card's own accessible name. The card is a link into that
     * Stage's block in the contents, and a link whose name is everything
     * inside it announces "1 Complete Stage 1 Visible at a glance" — four
     * facts where the destination is one. It names the Stage it goes to, so
     * the visible "Stage 1" is inside the spoken name (WCAG 2.5.3).
     */
    goToStage: (stage: number) => string
    /**
     * The way from the progress bar to the work it is counting. It names the
     * Stage rather than a Competency: Stages are a sequence and this page
     * already says which one the Learner stands in, while the Competencies
     * inside one may be taken in any order and the No False Current Rule
     * forbids this page naming a next one.
     */
    goToCurrentStage: string
    programmeStages: string
    open: string
    contentsTitle: string
    /** A Stage's own state, said in words beside the colour and the shape. */
    stageState: Record<StageState, string>
    stageHeading: (stage: number) => string
    done: (done: number, total: number) => string
    status: Record<QuizStatus, string>
    attempts: (n: number) => string
    /**
     * The way into the Competency, worded for the state the row is already
     * reporting beside it. "Start" on a row that says `Passed · 3 attempts`
     * is the link disagreeing with the status two lines above it.
     *
     * This is not the Row Action Exception being broken: that rule is about
     * the repeated *button*, which stays identical down all four rows. This
     * column already varies per row — the status and the attempt count are
     * the two things in it that do — and the link is describing the same one
     * fact they are.
     */
    openCompetency: Record<QuizStatus, string>
    openQuiz: string
    capstoneHeading: string
    capstoneExplanation: string
    capstoneLocked: string
    locked: string
    capstoneOpen: string
    capstoneSubmitted: string
    /** All three, in Stage order — one list rather than a first and a rest. */
    stages: { name: string; detail: string }[]
    visibility: string
  }
> = {
  en: {
    heading: 'Learn',
    intro: [
      'Build the ability to find usability defects in real screens and explain each one by the name of a Principle.',
      "Start with any Competency. You reach Completion by passing every Competency's Gate Quiz and submitting a Self-Audit Report for each Stage.",
    ],
    stageProgress: (stage) => `Stage ${stage} progress`,
    goToStage: (stage) => `Go to Stage ${stage} in the contents`,
    goToCurrentStage: 'Go to the current stage',
    programmeStages: 'Programme stages',
    open: 'Open',
    contentsTitle: 'Programme contents',
    stageState: { unstarted: 'Not started', 'in-progress': 'In progress', complete: 'Complete' },
    stageHeading: (stage) => `Stage ${stage}`,
    done: (done, total) => `${done} / ${total} done`,
    status: {
      unstarted: 'Not started',
      'in-progress': 'In progress',
      passed: 'Passed',
    },
    attempts: (n) => (n === 1 ? '1 attempt' : `${n} attempts`),
    openCompetency: {
      unstarted: 'Start here',
      'in-progress': 'Continue',
      passed: 'Revisit',
    },
    openQuiz: 'Open the Gate Quiz',
    capstoneHeading: 'Self-Audit Report',
    capstoneExplanation:
      'The capstone: audit a real page unaided, using everything the four Competencies taught.',
    capstoneLocked: 'Unlocks when all four Gate Quizzes are passed.',
    locked: 'Locked',
    capstoneOpen: 'Open the Self-Audit Report',
    capstoneSubmitted: 'Submitted',
    stages: [
      { name: 'Stage 1', detail: 'Visible at a glance' },
      { name: 'Stage 2', detail: 'Visible by walking the flow' },
      { name: 'Stage 3', detail: 'Visible only to someone else' },
    ],
    visibility:
      'A programme maintainer can see your progress: which Stages you have completed, how long since your last activity, and how many attempts each quiz took. Nothing ranks you against anyone.',
  },
  ko: {
    heading: '학습',
    intro: [
      '실제 화면에서 사용성 결함을 찾고, 그 결함을 원칙 이름으로 설명하는 능력을 기릅니다.',
      '원하는 역량부터 시작할 수 있습니다. 역량마다 퀴즈를 통과하고 단계마다 자가 점검 리포트를 제출하면 수료합니다.',
    ],
    stageProgress: (stage) => `${stage}단계 진도`,
    goToStage: (stage) => `${stage}단계 목차로 이동`,
    goToCurrentStage: '현재 단계로 이동',
    programmeStages: '프로그램 단계',
    open: '열림',
    contentsTitle: '목차',
    stageState: { unstarted: '시작 전', 'in-progress': '진행 중', complete: '수료' },
    stageHeading: (stage) => `${stage}단계`,
    done: (done, total) => `${total}개 중 ${done}개 완료`,
    status: { unstarted: '시작 전', 'in-progress': '진행 중', passed: '통과' },
    attempts: (n) => `${n}회 시도`,
    openCompetency: {
      unstarted: '시작하기',
      'in-progress': '이어서 하기',
      passed: '복습하기',
    },
    openQuiz: '퀴즈 열기',
    capstoneHeading: '자가 점검 리포트',
    capstoneExplanation:
      '역량 네 개에서 배운 것을 모두 활용해 실제 페이지를 혼자 점검하는 마무리 과제입니다.',
    capstoneLocked: '퀴즈 네 개를 모두 통과하면 열립니다.',
    locked: '잠김',
    capstoneOpen: '자가 점검 리포트 열기',
    capstoneSubmitted: '제출 완료',
    stages: [
      { name: '1단계', detail: '한눈에 보이는 결함' },
      { name: '2단계', detail: '플로우를 따라가야 보이는 결함' },
      { name: '3단계', detail: '남이 봐야 보이는 결함' },
    ],
    visibility:
      '운영자는 진도를 볼 수 있습니다. 어느 단계까지 수료했는지, 마지막 활동 후 얼마나 지났는지, 퀴즈마다 몇 번 시도했는지가 보입니다. 다른 학습자와 비교해 순위를 매기지는 않습니다.',
  },
}

/**
 * The capstone's mark in the station list. It carries a sheet of paper rather
 * than a fifth number, because the report is not a fifth Competency — and
 * because a number in a badge is what the four rows above already are. A
 * rotated badge was tried first and read as one more rounded square: same
 * shape family, so the difference never registered.
 */
function ReportMark({ className }: { className: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5" />
      <path d="M9 13h6" />
      <path d="M9 17h4" />
    </svg>
  )
}

/**
 * Where a Stage's block sits in the contents, written once because two places
 * point at it — the Stage's own card, and the progress bar's way to the Stage
 * the Learner stands in — and a fragment that only matches in one of them is
 * a link that silently does nothing.
 */
function stageAnchor(stage: number): string {
  return `stage-${stage}`
}

/**
 * The line a row shows: the objective's first sentence, and nothing after it.
 *
 * Six of the twelve objectives end in a sentence that draws a boundary rather
 * than naming an action — where this Competency stops and the neighbouring one
 * takes over ("무언가 잘못됐을 때 인터페이스가 하는 말은 오류 처리의 몫이다"). That
 * sentence earns its place on the Competency page, where the Learner has
 * already chosen and is asking what they are in for. It does not earn a place
 * in a directory, whose whole job is comparing thirteen peers: it made the
 * rows three and a half times one another's length, on the board that lists
 * Readability as a Competency.
 *
 * The objective field is the same one the Competency page prints whole under
 * "이 역량 학습 후 할 수 있는 것", so nothing is lost by cutting here — the rest
 * is one click away, under a heading that says what it is. An objective with
 * no sentence end inside it is returned untouched rather than cut mid-clause.
 */
function directoryLine(objective: string): string {
  const end = objective.search(/(?<=[.。])\s/)
  return end === -1 ? objective : objective.slice(0, end)
}

/**
 * One Stage, in two arrangements.
 *
 * From `sm` it is the card DESIGN.md draws: mark and status on the first line,
 * the Stage's name and its one-line description beneath. Below `sm` the same
 * four pieces become a single row inside the strip's shared card — mark, name
 * and status across one line, the description under the name.
 *
 * The reason is what a phone's first screen was spending. Three separate
 * stacked cards cost 446px to say "Stage 1 is open and the other two are not
 * written yet", which is 53% of an iPhone viewport, and pushed the first
 * Competency — the only thing on this page a Learner can act on — entirely
 * below the fold. Drop-out is this programme's failure mode, and a first
 * screen carrying no work is where it starts.
 *
 * The grouping does not change with the band, only the container count: three
 * cards in a row above `sm`, three rows in one card below it. Both read as one
 * object, which is what the strip is.
 */
function StageCard({
  number,
  name,
  detail,
  status,
  state,
  href,
  label,
}: {
  number: number
  name: string
  detail: string
  status: string
  state: StageState
  /** The Stage's block in the contents below, on this same page. */
  href: string
  /** What the card is called when it is spoken rather than seen. */
  label: string
}) {
  // Three ways at once — the fill is the colour, the ring and its half-fill are
  // the shape, and `status` beside it is the word. This platform teaches that
  // colour alone is unreadable to some Learners, so its own overview may not
  // encode a state in colour and nothing else.
  const mark =
    state === 'complete'
      ? 'bg-oxblood text-white'
      : state === 'in-progress'
        ? 'text-oxblood shadow-[inset_0_0_0_2px_var(--oxblood),inset_0_-5px_0_0_var(--oxblood)]'
        : 'shadow-[inset_0_0_0_2px_var(--blue-grey)]'

  return (
    /*
      The whole card is the way into its Stage's block in the contents below.
      A card and not a word inside it: the strip is three peers and the target
      is the Stage, so the object that names the Stage is the object that goes
      to it — and on a phone, where the three are rows in one card, a link
      confined to the name would be a 44px row with a 22px target in it.

      `press` because this is a control the Answering Control Rule reaches by
      opt-in and not by shape: an `<a>` may be a pill, a card, or three words
      in a sentence, and only the author knows which. Without it a card that
      is plainly pressable answers a press with nothing, which is ERR-216's
      defect on the page whose fourth Competency teaches it.

      No `aria-current` on the Stage the Learner stands in, and no treatment
      picking it out: the strip says each Stage's own state in three channels
      already, and a current card would be the sequence the No False Current
      Rule refuses. Which Stage is current is the progress bar's sentence.
    */
    <Link
      href={href}
      aria-label={label}
      data-stage={number}
      data-stage-state={state}
      className="press group grid grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-x-sibling text-ink sm:grid-cols-[auto_minmax(0,1fr)] sm:items-start sm:gap-x-sibling sm:rounded-card sm:bg-surface sm:p-card sm:shadow-card"
    >
      <span
        aria-hidden
        className={`col-start-1 row-start-1 grid size-7 place-items-center rounded-full text-label font-bold sm:size-9 ${mark}`}
      >
        {number}
      </span>
      <span className="col-start-3 row-start-1 justify-self-end text-label font-bold sm:col-start-2">
        {status}
      </span>
      {/* The arrow is the page's own way of drawing a way in — the same one
          each Competency row's link wears — and it is what stops a card that
          navigates from looking like the read-only summary it used to be.
          `aria-hidden`, because the destination is already in the card's
          spoken name and a repeated glyph is noise there. */}
      <h3 className="col-start-2 row-start-1 min-w-0 text-title font-bold text-ink underline-offset-4 group-hover:underline sm:col-span-2 sm:col-start-1 sm:row-start-2 sm:mt-sibling">
        {name}
        <span aria-hidden className="text-oxblood">
          &nbsp;→
        </span>
      </h3>
      <p className="col-span-2 col-start-2 row-start-2 mt-1 text-body-sm text-ink-2 sm:col-span-2 sm:col-start-1 sm:row-start-3">
        {detail}
      </p>
    </Link>
  )
}

/**
 * Where a Learner lands (#20): the whole programme as one table of contents,
 * with Stage 1 expanded. Its Competencies are independent entry points rather
 * than a sequence; everything shown comes from this Learner's own records.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  return { title: COPY[isLanguage(lang) ? lang : 'en'].heading }
}

export default async function Learn({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  if (!isLanguage(lang)) notFound()
  const session = await requireSession(lang)
  const copy = COPY[lang]

  // Every declared Stage, in the programme's order (#79). This overview showed
  // Stage 1 and called the other two "In preparation"; both are authored now,
  // and a statement that has become false is worse than one that is missing.
  const progress = await progressFor(session.email)
  const stages = content.config.stages.map((declared) => ({
    stage: declared.stage,
    progress: stageProgress(progress, declared.stage),
    competencies: competenciesOfStage(content.config, declared.stage).map((slug) =>
      content.competencies.find((competency) => competency.slug === slug)!,
    ),
  }))

  // The Stage the Learner is standing in, and how far through it. The bar
  // counts that Stage and names it — this page's job is to answer "what now",
  // and a bar counting a Stage closed months ago answers nothing. Both answers
  // are the progress module's (#128); what stays here is which card to draw.
  const standing = stageStandingIn(progress)
  const current = stages.find((entry) => entry.stage === standing.stage)!
  const percent = completionPercent(standing)

  return (
    <main className="mx-auto w-full max-w-4xl px-0.5">
      <header className="grid gap-inset px-1.5 pb-card sm:grid-cols-[minmax(0,1fr)_240px] sm:items-end">
        <div>
          <h1 className="font-serif text-display font-bold text-ink">{copy.heading}</h1>
          <p className="mt-3 max-w-measure text-body text-ink">{copy.intro[0]}</p>
          <p className="mt-2 max-w-measure text-body text-ink">{copy.intro[1]}</p>
        </div>
        <div>
          <div className="flex items-center justify-between gap-sibling text-label font-bold">
            <span>{copy.stageProgress(current.stage)}</span>
            <span>{copy.done(current.progress.stepsDone, current.progress.stepsTotal)}</span>
          </div>
          <div
            className="mt-2 h-2 overflow-hidden rounded-full bg-blue-grey/35"
            role="progressbar"
            aria-label={copy.stageProgress(current.stage)}
            aria-valuemin={0}
            aria-valuemax={current.progress.stepsTotal}
            aria-valuenow={current.progress.stepsDone}
            // Without this a screen reader announces a bare "20%", which counts
            // nothing a Learner can name. The visible line beside the bar
            // already says what is being counted; this makes them say it alike.
            aria-valuetext={copy.done(current.progress.stepsDone, current.progress.stepsTotal)}
          >
            <span
              className="block h-full rounded-full bg-oxblood"
              style={{ width: `${percent}%` }}
            />
          </div>
          {/* The bar names a Stage and counts it; this is the way to it. The
              sentence above is the only place on the page that says which
              Stage the Learner stands in, so it is the only place a way there
              can hang without inventing a current one among peers.

              A link and not a pill: the Row Action Exception permits the one
              repeated button per row and forbids a second, differently
              weighted one beside it, and the four `퀴즈 열기` pills below are
              that one. Oxblood at the label step with a trailing arrow is what
              this page already makes its non-pill ways in out of. */}
          <Link
            href={`#${stageAnchor(current.stage)}`}
            className="mt-1 inline-flex min-h-11 items-center text-label font-bold text-oxblood underline-offset-4 hover:underline"
          >
            {copy.goToCurrentStage}
            <span aria-hidden>&nbsp;→</span>
          </Link>
        </div>
      </header>

      {/* Labelled by its own heading rather than by a duplicate `aria-label`,
          which made a screen reader announce the region's name twice — and
          left two sibling sections on one page naming themselves two
          different ways. */}
      <section aria-labelledby="programme-stages">
        <h2 id="programme-stages" className="sr-only">
          {copy.programmeStages}
        </h2>
        <div className="grid gap-sibling rounded-card bg-surface p-card shadow-card sm:grid-cols-3 sm:bg-transparent sm:p-0 sm:shadow-none">
          {stages.map((entry, index) => {
            const state = stageState(entry.progress)
            return (
              <StageCard
                key={entry.stage}
                number={entry.stage}
                name={copy.stages[index].name}
                detail={copy.stages[index].detail}
                status={copy.stageState[state]}
                state={state}
                href={`#${stageAnchor(entry.stage)}`}
                label={copy.goToStage(entry.stage)}
              />
            )
          })}
        </div>
      </section>

      <section className="mt-card" aria-labelledby="programme-contents">
        <div className="px-1.5">
          <h2 id="programme-contents" className="font-serif text-headline font-bold text-ink">
            {copy.contentsTitle}
          </h2>
        </div>

        {/* One block per Stage, each with its own heading and its own capstone.
            The rows are identical across the three on purpose: a Competency is
            an entry point wherever it sits, and giving the later Stages a
            different row would say they are a different kind of work. */}
        {stages.map((entry) => {
          // One word for where the capstone stands, instead of the two booleans
          // it is derived from. This block read them four times — the attribute,
          // the mark, the status word and whether the link renders — and four
          // readings of one fact are four places to change it (#128).
          const capstone = capstoneState(entry.progress)

          return (
          <div key={entry.stage} className="mt-card first:mt-sibling">
            {/* The landing point for the Stage's card and for the progress
                bar's way here. `scroll-mt` adds room the fragment jump knows
                nothing about, so the heading arrives with space below the
                header's edge rather than flush against it; `tabIndex={-1}`
                is what carries the keyboard and the screen reader to the same
                place the scroll took the eye, since a heading is not focusable
                on its own and the browser would otherwise move focus nowhere. */}
            <h3
              id={stageAnchor(entry.stage)}
              tabIndex={-1}
              className="scroll-mt-card px-1.5 font-serif text-headline font-bold text-ink"
            >
              {copy.stageHeading(entry.stage)}
            </h3>

            <div className="mt-sibling grid gap-sibling">
              {entry.competencies.map((competency, index) => {
                const quiz = entry.progress.quizzes[competency.slug]

                return (
                  <article
                    key={competency.slug}
                    data-competency={competency.slug}
                    data-quiz-status={quiz.status}
                    className="@container grid gap-sibling rounded-card bg-surface p-card shadow-card sm:grid-cols-[44px_minmax(0,1fr)_auto] sm:items-start"
                  >
                    <span
                      aria-hidden
                      className={`grid size-11 place-items-center rounded-badge text-label font-bold ${
                        quiz.status === 'passed'
                          ? 'bg-oxblood text-white'
                          : quiz.status === 'in-progress'
                            ? 'text-oxblood shadow-[inset_0_0_0_2px_var(--oxblood),inset_0_-5px_0_0_var(--oxblood)]'
                            : 'text-ink shadow-[inset_0_0_0_2px_var(--blue-grey)]'
                      }`}
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>

                    <div className="min-w-0">
                      {/* The 44px row height belongs to the link, not to the
                          heading around it. It was on the heading, so the row
                          looked like a 44px target and only the 22px of text
                          actually answered a tap. */}
                      <h3 className="text-title font-bold">
                        <Link
                          href={`/${lang}/learn/${competency.slug}`}
                          className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
                        >
                          {competency.name[lang]}
                        </Link>
                      </h3>
                      <p className="mt-1 max-w-measure text-body-sm text-ink-2">
                        {directoryLine(competency.objective[lang])}
                      </p>
                    </div>

                    <div className="flex min-w-0 flex-col gap-sibling sm:items-end">
                      {/* The 44px is what holds this line level with the row's
                          name and mark. The inner span is load-bearing: as direct
                          flex children the status and the attempt count become
                          separate flex items, and flex layout drops the space
                          before the separator. */}
                      <p className="text-label font-bold text-ink sm:flex sm:min-h-11 sm:items-center">
                        <span>
                          {copy.status[quiz.status]}
                          <span className="text-ink-2"> · {copy.attempts(quiz.attempts)}</span>
                        </span>
                      </p>
                      {/* The row's two ways in, in the order they are meant to be
                          taken. The Competency was reachable only through its own
                          name, which recovers its underline on hover — and a phone
                          has no hover to recover it from, so on touch the only
                          thing in the row that looked pressable was the quiz. A
                          directory whose sole visible action skips the reading is
                          not what the Studio Board Rule describes.

                          A link and not a second pill: DESIGN.md's Row Action
                          Exception permits the one repeated button per row and
                          says never alongside a second differently-weighted one.
                          Oxblood at the label step is what this system already
                          makes links out of, and the arrow is what makes it read
                          as a way in rather than as a word.

                          Side by side only where the card can pay for it. The
                          description beside this column is a `minmax(0,1fr)`,
                          which will shrink to nothing rather than push the action
                          column back: laid out as a row on a 560px card, the
                          English objective measured 93px wide and ran to twelve
                          lines of ribbon — on the row whose own Competency is
                          Readability. Below the threshold the link stacks over the
                          button and the column is the button's width again, which
                          is what it was before this link existed.

                          The card is asked and not the viewport: DESIGN.md allows
                          three viewport bands and no fourth, and a component with
                          a width of its own asks the container it stands in. 780px
                          is where the description still has ~390px at the moment
                          the row forms, measured on the English labels, which are
                          the wider pair. */}
                      <div className="flex flex-col gap-sibling @min-[780px]:flex-row @min-[780px]:items-center">
                        <Link
                          href={`/${lang}/learn/${competency.slug}`}
                          className="inline-flex min-h-11 items-center self-start text-label font-bold text-oxblood underline-offset-4 hover:underline sm:self-end @min-[780px]:self-auto"
                        >
                          {copy.openCompetency[quiz.status]}
                          <span aria-hidden>&nbsp;→</span>
                        </Link>
                        <Link
                          href={`/${lang}/learn/${competency.slug}/quiz`}
                          className="press button-primary relative inline-flex w-full items-center justify-center @min-[780px]:w-auto"
                        >
                          {copy.openQuiz}
                          <LinkPending />
                        </Link>
                      </div>
                    </div>
                  </article>
            )
          })}

          <article
            data-report-status={capstone}
            className="grid gap-sibling rounded-card bg-surface p-card shadow-card sm:grid-cols-[44px_minmax(0,1fr)_auto] sm:items-start"
          >
            <span
              aria-hidden
              className={`grid size-11 place-items-center rounded-badge ${
                capstone === 'submitted'
                  ? 'bg-oxblood text-white'
                  : capstone === 'open'
                    ? 'text-oxblood shadow-[inset_0_0_0_2px_var(--oxblood),inset_0_-5px_0_0_var(--oxblood)]'
                    : 'text-ink shadow-[inset_0_0_0_2px_var(--blue-grey)]'
              }`}
            >
              <ReportMark className="size-[19px]" />
            </span>

            <div className="min-w-0">
              {/* Not a link, so the 44px lives on the heading here — it is
                  holding the row's first line level with the mark beside it,
                  not offering a target. */}
              <h3 className="flex min-h-11 items-center text-title font-bold">
                {copy.capstoneHeading}
              </h3>
              <p className="mt-1 max-w-measure text-body-sm text-ink-2">
                {capstone === 'locked' ? copy.capstoneLocked : copy.capstoneExplanation}
              </p>
            </div>

            <div className="flex min-w-0 flex-col gap-sibling sm:items-end">
              <p className="text-label font-bold text-ink sm:flex sm:min-h-11 sm:items-center">
                {capstone === 'submitted'
                  ? copy.capstoneSubmitted
                  : capstone === 'open'
                    ? copy.open
                    : copy.locked}
              </p>
              {capstone !== 'locked' && (
                <Link
                  href={`/${lang}/audit/${entry.stage}`}
                  className="press button-primary relative inline-flex w-full items-center justify-center"
                >
                  {copy.capstoneOpen}
                  <LinkPending />
                </Link>
              )}
            </div>
          </article>
            </div>
          </div>
          )
        })}
      </section>

      {/* Visible on the page every Learner lands on, before any first
          attempt — being watched is stated, not discovered (ADR-0005, #30).

          Body-sm, the step DESIGN.md names for this notice, and held to the
          reading measure. It was 11px running the full width of the board —
          the smallest type and the longest line on a page whose second
          Competency teaches that those two are how text stops being readable.
          A notice about who can see you may not be the fine print. Full ink,
          not faded: this sits on the board rather than on a white card, and the
          fade is allowed only on white. */}
      <p className="mt-sibling max-w-measure px-1.5 text-body-sm">{copy.visibility}</p>
    </main>
  )
}
