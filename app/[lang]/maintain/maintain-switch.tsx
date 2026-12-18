'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import type { Language } from '@/lib/language'

export type MaintainPage = 'learners' | 'content' | 'allowlist'

/**
 * The switch between the three maintain pages, under the rail's one
 * `Maintain` mark (DESIGN.md, Navigation).
 *
 * The panel switch's silhouette, and links for the same reasons that control
 * gives: each page is a real address, so it survives a refresh, opens in a new
 * tab, and the language switcher builds its counterpart from the pathname
 * alone. `aria-current="page"` says which one is open; no `role="tab"`, since
 * nothing here moves on arrow keys without leaving the page.
 *
 * Three segments where the panel switch allows two, and the difference is
 * recorded in DESIGN.md: a panel switch says "the same subject, in the other
 * version", which this does not. These are three sibling pages that used to
 * be three rail marks, and this is the rail's job moved onto the page.
 *
 * It matches by prefix, so the Content health page's own second panel
 * (`/content/defects`) keeps `Content health` lit.
 */
export function MaintainSwitch({
  lang,
  labels,
}: {
  lang: Language
  labels: { section: string } & Record<MaintainPage, string>
}) {
  const pathname = usePathname()
  const base = `/${lang}/maintain`
  const pages: MaintainPage[] = ['learners', 'content', 'allowlist']

  return (
    <nav
      aria-label={labels.section}
      // Full width below `sm`, three equal segments with no padding of their
      // own: a phone has about 330px here, and `Content health` at the panel
      // switch's 17px padding wrapped onto two lines inside its pill. Equal
      // `flex-1` widths centre each word without adding a spacing value the
      // design system does not have.
      className="flex w-full gap-0.5 rounded-full bg-surface p-1 shadow-pill sm:w-fit sm:max-w-full"
    >
      {pages.map((page) => {
        const href = `${base}/${page}`
        const active = pathname === href || pathname.startsWith(`${href}/`)
        return (
          <Link
            key={page}
            href={href}
            aria-current={active ? 'page' : undefined}
            // min-h-11 on the link itself: 44px belongs to whatever answers
            // the tap, not to the strip around it.
            className={`press flex min-h-11 flex-1 items-center justify-center rounded-full px-0 text-center text-label font-bold whitespace-nowrap sm:flex-none sm:px-[17px] ${
              active ? 'bg-oxblood text-white' : 'text-ink'
            }`}
          >
            {labels[page]}
          </Link>
        )
      })}
    </nav>
  )
}
