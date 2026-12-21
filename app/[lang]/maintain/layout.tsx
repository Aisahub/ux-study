import { notFound } from 'next/navigation'

import { requireMaintainer } from '@/lib/auth'
import { isLanguage, type Language } from '@/lib/language'

import { SideNavFrame } from '../side-nav'

const COPY: Record<Language, { section: string; learners: string; content: string; allowlist: string }> = {
  en: { section: 'Maintain', learners: 'Learners', content: 'Content health', allowlist: 'Allowlist' },
  ko: { section: '운영', learners: '학습자', content: '콘텐츠 상태', allowlist: '허용 목록' },
}

const PAGES = ['learners', 'content', 'allowlist'] as const

/**
 * What the account menu's 운영 row opens onto: the site's sidebar listing the
 * three maintain pages beside whichever of them is open (DESIGN.md,
 * Navigation). A layout so that crossing between them keeps the sidebar on
 * screen instead of re-rendering it. Matched by prefix, so the Content health
 * page's second panel (`/content/defects`) keeps 콘텐츠 상태 lit.
 *
 * The gate is asked here as well as on each page, for the reason the Content
 * health layout gives: a layout and its page render concurrently, and the
 * sidebar should not be drawn for somebody the page is about to refuse.
 */
export default async function MaintainLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  if (!isLanguage(lang)) notFound()
  await requireMaintainer(lang)

  const copy = COPY[lang]

  return (
    <SideNavFrame
      groups={[
        {
          id: 'maintain',
          items: PAGES.map((page) => ({
            id: page,
            label: copy[page],
            href: `/${lang}/maintain/${page}`,
            match: 'prefix' as const,
          })),
        },
      ]}
      label={copy.section}
      heading={copy.section}
    >
      {children}
    </SideNavFrame>
  )
}
