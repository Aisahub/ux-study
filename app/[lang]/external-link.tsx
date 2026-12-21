import type { ReactNode } from 'react'

import type { Language } from '@/lib/language'

const OPENS_NEW_TAB: Record<Language, string> = { en: 'opens in a new tab', ko: '새 탭에서 열림' }

/**
 * A link that leaves the platform, for nngroup.com and the like: a new tab,
 * no opener, and the ↗ arrow. The arrow says "new tab" to everyone who can see
 * it and to nobody who cannot, so the words are there too, for a screen reader.
 * Links inside the platform stay in the same tab and never use this.
 */
export function ExternalLink({
  href,
  lang,
  className,
  arrow = true,
  children,
}: {
  href: string
  lang: Language
  className?: string
  /** Off where the printed address already says the link leaves. */
  arrow?: boolean
  children: ReactNode
}) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      {arrow && <span aria-hidden> ↗</span>}
      <span lang={lang} className="sr-only">
        {' '}
        ({OPENS_NEW_TAB[lang]})
      </span>
    </a>
  )
}
