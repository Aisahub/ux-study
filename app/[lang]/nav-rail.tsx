'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { SignOut } from './sign-out'
import type { Language } from '@/lib/language'

export type RailId = 'learn' | 'glossary' | 'findings' | 'me' | 'maintain'

export interface RailItem {
  id: RailId
  href: string
  label: string
}

/**
 * Drawn in one grammar: 24px box, 1.7 stroke, round caps, no fill. Mixing an
 * outline set with a filled one is the Consistency defect this platform's
 * first Stage teaches Learners to find.
 */
const ICON: Record<RailId, React.ReactNode> = {
  learn: <path d="M4 5h7v14H4zM13 5h7v14h-7z" />,
  me: <path d="M4 19V9M10 19V5M16 19v-7M22 19H2" />,
  findings: (
    // A bulb, not a magnifier: a magnifier's web-wide reading is "search",
    // and the one guessable meaning of an unlabelled mark must not be the
    // wrong one — Mental-model inertia, from this platform's own curriculum.
    <>
      <path d="M12 3.5a5.5 5.5 0 0 0-3.4 9.8c.9.7 1.4 1.6 1.4 2.7h4c0-1.1.5-2 1.4-2.7A5.5 5.5 0 0 0 12 3.5z" />
      <path d="M10 19h4M10.8 21.5h2.4" />
    </>
  ),
  glossary: (
    // A closed book with a ribbon: a reference you look a word up in. The
    // Learn mark is an open spread, something being read through; this one is
    // shut and marked, something kept to hand.
    <>
      <path d="M6.2 3.5H19v14H6.2A2.2 2.2 0 0 0 4 19.7V5.7a2.2 2.2 0 0 1 2.2-2.2z" />
      <path d="M4 19.7a2.2 2.2 0 0 0 2.2 2.2H19v-4.4M10 3.5v6.2l2-1.5 2 1.5V3.5" />
    </>
  ),
  maintain: (
    // Sliders: the programme's settings, not a person and not a document,
    // since this one mark now stands for all three maintain pages.
    <>
      <path d="M4 7h9.5M18.5 7H20M4 17h1.5M10.5 17H20" />
      <circle cx="16" cy="7" r="2.5" />
      <circle cx="8" cy="17" r="2.5" />
    </>
  ),
}

/**
 * The rail. A client component only because the active mark needs the current
 * path; every item it renders was decided on the server (see platform-nav).
 *
 * Two forms, one component. From `sm` up it is the vertical rail DESIGN.md
 * draws: a column of circular marks, each with its word printed beneath it.
 * Below `sm` it becomes the bottom bar — the same marks, laid along the bottom
 * edge, where a thumb can reach them.
 *
 * Both forms show their labels. The bar always did, because a phone has no
 * hover to recover a word from. The rail did not until 2026-12-18: its words
 * were in `aria-label` and a hover tip, which asks a sighted reader to point at
 * every circle to learn what it is. An icon is recognised from its word, not
 * the other way round, and the rail now prints it at every width.
 *
 * Five marks at most (DESIGN.md, Navigation): a Learner's four, and one for a
 * Maintainer that stands for all three maintain pages.
 *
 * It is fixed rather than stacked below the content because the pages here are
 * long and self-paced: navigation a Learner has to scroll to the end of a Gate
 * Quiz to reach is navigation they will not use. The layout reserves the
 * matching space, so nothing is ever hidden underneath it.
 *
 * From `sm` up the rail is two parts, not one: the marks at the top and
 * signing out at the foot, with the gap between them absorbing whatever height
 * the marks do not use — two for a new Learner, five for a Maintainer.
 *
 * That foot has to be the foot of the *viewport*, which is why the column is
 * sticky and viewport-tall here. Left to stretch with the grid row it would be
 * as tall as the page, and on a Gate Quiz that puts signing out several
 * screens below the fold — the same defect the paragraph above refuses for the
 * bottom bar, arrived at from the other side. `min-h` rather than `h` so that
 * a viewport too short for five marks and the control grows the column and
 * scrolls instead of overlapping them.
 */
export function NavRail({ items, lang }: { items: RailItem[]; lang: Language }) {
  const pathname = usePathname()

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 flex h-(--bottom-bar) items-start justify-around gap-1 bg-white/72 px-2 pt-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-1px_2px_rgb(28_44_52/0.10),0_-10px_24px_rgb(28_44_52/0.06)] backdrop-blur-[22px] backdrop-saturate-150 sm:sticky sm:top-3.5 sm:h-auto sm:min-h-[calc(100dvh-28px)] sm:flex-col sm:items-center sm:justify-start sm:gap-3 sm:self-start sm:bg-transparent sm:px-0 sm:pt-2.5 sm:pb-2.5 sm:shadow-none sm:backdrop-blur-none"
    >
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`)
        return (
          <Link
            key={item.id}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            // `sm:w-full`: on the rail the link spans the 78px column rather
            // than shrinking to its 44px circle, so the word beneath has the
            // column's width to sit in instead of the glyph's.
            className="press relative flex min-w-0 flex-1 flex-col items-center gap-[5px] rounded-badge py-0.5 sm:w-full sm:flex-none sm:gap-1 sm:py-0"
          >
            <span
              className={`grid size-11 shrink-0 place-items-center rounded-full ${
                active ? 'bg-oxblood text-white' : 'bg-surface text-ink-2 shadow-pill'
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden
                className="size-[19px] fill-none stroke-current stroke-[1.7] [stroke-linecap:round] [stroke-linejoin:round]"
              >
                {ICON[item.id]}
              </svg>
            </span>
            {/* The link's name: printed, not hidden in `aria-label`, so what a
                screen reader announces is what a sighted reader sees.
                On the bar, two lines' worth of room is reserved whether or not
                the label needs it, so the bar is the same height for a Learner
                with two marks and a Maintainer with five — a navigation that
                changed height as you moved through it would be the Consistency
                defect this platform's third Competency teaches. On the rail
                the reserve is dropped (`sm:min-h-0`): every label there is one
                line in the 78px column, and the column's height is not fixed
                anyway.
                38px is two lines of the label step: it is derived from that
                step's size and line height (13.5 × 1.4 × 2 = 37.8), not chosen,
                so it moves when the step moves. It was 34px while the step was
                12px, and the mismatch is invisible until a bar mixes one-line
                and two-line labels. */}
            <span
              // `keep-all` so a two-word Korean label breaks at its space
              // rather than mid-word — `콘텐츠 상태` was splitting as
              // `콘텐 / 츠 상태` while it was a mark of its own. `anywhere` is the fallback for a single
              // long word with no space to break at (`마이페이지`), which
              // keep-all alone would let overflow the mark's width.
              className={`line-clamp-2 min-h-[38px] w-full text-center text-label font-bold break-keep text-balance [overflow-wrap:anywhere] sm:min-h-0 ${
                active ? 'text-oxblood' : 'text-ink-2'
              }`}
            >
              {item.label}
            </span>
          </Link>
        )
      })}

      {/* `mt-auto` is what puts it at the foot: the marks keep their natural
          height at the top and this takes up the slack, so the control sits in
          the same place whether two marks are above it or five. Hidden below
          `sm`: the bar holds destinations, and signing out is an action, so
          the top bar carries it there instead (see the layout). */}
      <SignOut lang={lang} className="mt-auto hidden shrink-0 sm:block" />
    </nav>
  )
}
