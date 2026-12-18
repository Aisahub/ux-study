import { notFound } from 'next/navigation'

import { requireMaintainer } from '@/lib/auth'
import { isLanguage, type Language } from '@/lib/language'

import { MaintainSwitch } from './maintain-switch'

const COPY: Record<Language, { section: string; learners: string; content: string; allowlist: string }> = {
  en: { section: 'Maintain', learners: 'Learners', content: 'Content health', allowlist: 'Allowlist' },
  ko: { section: '운영', learners: '학습자', content: '콘텐츠 상태', allowlist: '허용 목록' },
}

/**
 * What the rail's one `Maintain` mark opens onto: the switch between the three
 * maintain pages, above whichever of them is open. A layout so that crossing
 * between them keeps the switch on screen instead of re-rendering it.
 *
 * The gate is asked here as well as on each page, for the reason the Content
 * health layout gives: a layout and its page render concurrently, and the
 * switch should not be drawn for somebody the page is about to refuse.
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

  return (
    <>
      <div className="mx-auto w-full max-w-4xl px-0.5 pb-[26px]">
        <MaintainSwitch lang={lang} labels={COPY[lang]} />
      </div>
      {children}
    </>
  )
}
