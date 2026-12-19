'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export interface SiteLink {
  href: string
  label: string
}

/**
 * The header's three destinations. A client component only because the
 * current link needs the path; the links themselves are decided on the server.
 *
 * The current link is oxblood with a 2px oxblood bar under its word, and says
 * so with `aria-current="page"`, so colour is not the only channel. Matched by
 * prefix, so a Competency page keeps UX 실무 lit and an entry page keeps 용어표
 * lit. Pages under none of the three (My page, Findings, Maintain) light none:
 * they are reached from the account pill, and lighting a link they do not
 * belong to would say the reader is somewhere they are not.
 *
 * Each link is 44px tall with 12px of side padding, and the row is pulled 12px
 * left so the first word lines up with the wordmark above it on a phone.
 */
export function SiteNav({ links, label, className = '' }: { links: SiteLink[]; label: string; className?: string }) {
  const pathname = usePathname()

  return (
    <nav aria-label={label} className={`-ml-3 flex gap-1 lg:-mr-3 lg:ml-0 ${className}`}>
      {links.map((link) => {
        const current = pathname === link.href || pathname.startsWith(`${link.href}/`)
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={current ? 'page' : undefined}
            className={`press relative flex min-h-11 items-center px-3 text-title font-bold whitespace-nowrap ${
              current
                ? 'text-oxblood after:absolute after:inset-x-3 after:bottom-1.5 after:h-0.5 after:bg-oxblood'
                : 'text-ink'
            }`}
          >
            {link.label}
          </Link>
        )
      })}
    </nav>
  )
}
