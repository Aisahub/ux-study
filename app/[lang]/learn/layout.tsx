import { notFound } from 'next/navigation'

import { requireSession } from '@/lib/auth'
import { competenciesOfStage } from '@/lib/content'
import { isLanguage, type Language } from '@/lib/language'
import { capstoneState, progressFor, type CapstoneState, type QuizStatus } from '@/lib/progress'
import { content } from '@/lib/server-content'

import { SideNavFrame, type SideNavGroup } from '../side-nav'

export const dynamic = 'force-dynamic'

/**
 * The names here are the ones the Learn overview already prints, so a row in
 * the sidebar and the card it leads to say the same thing.
 */
const COPY: Record<
  Language,
  {
    heading: string
    label: string
    overview: string
    stages: { name: string; detail: string }[]
    status: Record<Exclude<QuizStatus, 'unstarted'>, string>
    capstone: string
    capstoneStatus: Record<CapstoneState, string>
  }
> = {
  en: {
    heading: 'Practice',
    label: 'Practice contents',
    overview: 'Overview',
    stages: [
      { name: 'Stage 1', detail: 'Visible at a glance' },
      { name: 'Stage 2', detail: 'Visible by walking the flow' },
      { name: 'Stage 3', detail: 'Visible only to someone else' },
    ],
    status: { 'in-progress': 'In progress', passed: 'Passed' },
    capstone: 'Self-Audit Report',
    capstoneStatus: { locked: 'Locked', open: 'Open', submitted: 'Submitted' },
  },
  ko: {
    heading: 'UX 실무',
    label: 'UX 실무 목차',
    overview: '전체 진행',
    stages: [
      { name: '1단계', detail: '한눈에 보이는 결함' },
      { name: '2단계', detail: '플로우를 따라가야 보이는 결함' },
      { name: '3단계', detail: '남이 봐야 보이는 결함' },
    ],
    status: { 'in-progress': '진행 중', passed: '통과' },
    capstone: '자가 점검 리포트',
    capstoneStatus: { locked: '잠김', open: '열림', submitted: '제출 완료' },
  },
}

/**
 * UX 실무's sidebar, around every page under `/learn`: the overview, then
 * each Stage with its four Competencies and its Self-Audit Report, each row
 * carrying this Learner's own standing from their records (ADR-0005). No new
 * scoring: a Competency is passed, in progress or not started exactly as the
 * overview says, and a not-started row carries no word at all.
 *
 * Not on a Gate Quiz attempt, which keeps the full width for the item and its
 * screen (DESIGN.md, Layout). The Self-Audit Report and the Findings library
 * live outside `/learn`, so this layout never reaches them.
 */
export default async function LearnLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  if (!isLanguage(lang)) notFound()
  const session = await requireSession(lang)
  const progress = await progressFor(session.email)
  const copy = COPY[lang]
  const base = `/${lang}/learn`

  const groups: SideNavGroup[] = [
    { id: 'overview', items: [{ id: 'overview', label: copy.overview, href: base }] },
    ...progress.stages.map((stage, index): SideNavGroup => {
      const names = copy.stages[index] ?? { name: String(stage.stage), detail: '' }
      const capstone = capstoneState(stage)
      return {
        id: `stage-${stage.stage}`,
        heading: names.name,
        detail: names.detail,
        items: [
          ...competenciesOfStage(content.config, stage.stage).map((slug, position) => {
            const competency = content.competencies.find((entry) => entry.slug === slug)!
            const status = stage.quizzes[slug]?.status ?? 'unstarted'
            return {
              id: slug,
              num: String(position + 1),
              label: competency.name[lang],
              href: `${base}/${slug}`,
              match: 'prefix' as const,
              status:
                status === 'unstarted' ? undefined : { label: copy.status[status], done: status === 'passed' },
            }
          }),
          {
            id: `audit-${stage.stage}`,
            label: copy.capstone,
            href: `/${lang}/audit/${stage.stage}`,
            status: { label: copy.capstoneStatus[capstone], done: capstone === 'submitted' },
          },
        ],
      }
    }),
  ]

  return (
    <SideNavFrame groups={groups} label={copy.label} heading={copy.heading} hideOn="/quiz/[^/]+$">
      {children}
    </SideNavFrame>
  )
}
