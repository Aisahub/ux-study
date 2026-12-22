'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'

/**
 * One row of the sidebar. With `href` it is a route link, current when the
 * pathname matches it; without one it is an in-page anchor to the element
 * whose id is `id`, current by scroll position.
 */
export interface SideNavItem {
  id: string
  label: string
  /** Printed in the 22px column before the label, oxblood when current; empty for none. */
  num?: string
  href?: string
  /** `prefix` keeps the row lit on the pages under it (a Competency's notes and quiz). */
  match?: 'exact' | 'prefix'
  /** A quiet word at the row's end; `done` draws a check instead and says the word to a screen reader. */
  status?: { label: string; done?: boolean }
  /** 1 for a second-level row (the term table's groups under a class), indented at `body-sm`. */
  depth?: 1
}

/**
 * Items under an optional heading. A group with an `id` and no heading of its
 * own text is still hidden by `hiddenIds`, so a search can drop a whole group.
 */
export interface SideNavGroup {
  id: string
  heading?: string
  /** A second, quieter line under the heading (what a Stage detects). */
  detail?: string
  items: SideNavItem[]
}

function isCurrentRoute(item: SideNavItem, pathname: string): boolean {
  if (!item.href) return false
  if (pathname === item.href) return true
  return item.match === 'prefix' && pathname.startsWith(`${item.href}/`)
}

/**
 * The id of the anchor the reader is in: the last one whose top has passed
 * the sticky header (plus `offset`). Elements that are `hidden` are skipped,
 * and a `toc:refresh` event asks again for filters that hide without scrolling.
 */
function useCurrentAnchor(ids: string[], offset: number): string {
  const [current, setCurrent] = useState('')
  const key = ids.join(' ')
  useEffect(() => {
    if (!key) return
    const list = key.split(' ')
    const tick = () => {
      const hdr = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr')) || 64
      let on = ''
      for (const id of list) {
        const element = document.getElementById(id)
        if (!element || element.hidden) continue
        if (element.getBoundingClientRect().top <= hdr + offset) on = id
        else break
      }
      setCurrent(on)
    }
    tick()
    addEventListener('scroll', tick, { passive: true })
    addEventListener('resize', tick)
    addEventListener('toc:refresh', tick)
    return () => {
      removeEventListener('scroll', tick)
      removeEventListener('resize', tick)
      removeEventListener('toc:refresh', tick)
    }
  }, [key, offset])
  return current
}

/** The current item's id, whichever kind of row it is. */
function useCurrent(groups: SideNavGroup[], offset: number): string {
  const pathname = usePathname()
  const anchors = useMemo(
    () => groups.flatMap((group) => group.items.filter((item) => !item.href).map((item) => item.id)),
    [groups],
  )
  const anchor = useCurrentAnchor(anchors, offset)
  for (const group of groups) {
    for (const item of group.items) if (isCurrentRoute(item, pathname)) return item.id
  }
  return anchor
}

function Check() {
  return (
    <svg
      viewBox="0 0 12 12"
      aria-hidden
      className="size-3.5 fill-none stroke-current stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]"
    >
      <path d="M2.5 6.5 5 9l4.5-5.5" />
    </svg>
  )
}

function SideNavList({
  groups,
  current,
  hiddenIds,
}: {
  groups: SideNavGroup[]
  current: string
  hiddenIds?: Set<string>
}) {
  return (
    // Groups without a heading (the term table's classes) run on at the rows'
    // own 2px rhythm; a headed group (a Stage) stands off by `inset`.
    <div className="grid gap-0.5">
      {groups.map((group) => {
        if (hiddenIds?.has(group.id)) return null
        const items = group.items.filter((item) => !hiddenIds?.has(item.id))
        if (items.length === 0) return null
        const headingId = group.heading ? `${group.id}-heading` : undefined
        return (
          // A labelled group and not a heading or a `section`: headings here
          // would sit before the page's own h1, and a named `section` is a
          // landmark, which would add one per group to the landmark list.
          <div
            key={group.id}
            role={headingId ? 'group' : undefined}
            aria-labelledby={headingId}
            className={headingId ? 'not-first:mt-inset' : undefined}
          >
            {group.heading && (
              <p id={headingId} className="px-3.5 pb-1.5">
                <span className="block text-label font-bold text-ink">{group.heading}</span>
                {group.detail && <span className="block text-body-sm text-ink-2">{group.detail}</span>}
              </p>
            )}
            <ul className="grid gap-0.5">
              {items.map((item) => {
                const on = current === item.id
                const className = `grid min-h-11 grid-cols-[22px_minmax(0,1fr)_auto] items-center gap-x-0 rounded-full py-2 pr-3.5 leading-[1.35] ${
                  item.depth ? 'pl-9 text-body-sm' : 'pl-3.5 text-body'
                } ${
                  on ? 'bg-surface font-bold text-ink shadow-pill' : 'text-ink-2 hover:bg-white/60'
                }`
                const inner = (
                  <>
                    <b className={on ? 'text-oxblood' : ''}>{item.num}</b>
                    <span>{item.label}</span>
                    {item.status &&
                      (item.status.done ? (
                        <span className="ml-2 text-oxblood">
                          <Check />
                          <span className="sr-only">{item.status.label}</span>
                        </span>
                      ) : (
                        <span className="ml-2 text-label font-bold whitespace-nowrap text-ink-2">
                          {item.status.label}
                        </span>
                      ))}
                  </>
                )
                return (
                  <li key={item.id}>
                    {item.href ? (
                      <Link href={item.href} aria-current={on ? 'page' : undefined} className={className}>
                        {inner}
                      </Link>
                    ) : (
                      <a href={`#${item.id}`} aria-current={on ? 'location' : undefined} className={className}>
                        {inner}
                      </a>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        )
      })}
    </div>
  )
}

interface SideNavProps {
  groups: SideNavGroup[]
  /** The `nav` landmark's name, e.g. "UX 실무 목차". */
  label: string
  /** The small heading over the list, and the narrow pill's button word. */
  heading: string
  /** How far past the sticky header an anchor's top must be to count as reached. */
  offset?: number
  hiddenIds?: Set<string>
  lang?: string
}

/**
 * The site's one sidebar, from `wide` (1100px) up: sticky just under the site
 * header, the current row a white pill with an oxblood number. Rows are route
 * links or in-page anchors, may sit under group headings, and may end in a
 * status. Hidden below `wide`, where `SideNavBar` takes over.
 */
export function SideNav({ groups, label, heading, offset = 40, hiddenIds, lang }: SideNavProps) {
  const current = useCurrent(groups, offset)
  return (
    <aside className="hidden wide:sticky wide:top-(--hdr) wide:block wide:max-h-[calc(100dvh-var(--hdr))] wide:self-start wide:overflow-auto wide:py-inset wide:pr-2 wide:[scrollbar-gutter:stable]">
      <nav aria-label={label}>
        <span className="block px-3.5 pb-2.5 text-label font-bold text-ink-2">{heading}</span>
        <div lang={lang}>
          <SideNavList groups={groups} current={current} hiddenIds={hiddenIds} />
        </div>
      </nav>
    </aside>
  )
}

/**
 * The same sidebar below `wide`: a white pill naming the current row, with a
 * sunk button that opens the whole list under it. A native `<details>`, so it
 * opens with JavaScript off and tells a screen reader its state; following a
 * link closes it.
 */
export function SideNavBar({
  groups,
  label,
  heading,
  offset = 40,
  hiddenIds,
  lang,
  compact = false,
}: SideNavProps & {
  /** Only the button, for a row that already holds something else (the term table's search). */
  compact?: boolean
}) {
  const current = useCurrent(groups, offset)
  const details = useRef<HTMLDetailsElement>(null)
  const pathname = usePathname()
  const on = groups.flatMap((group) => group.items).find((item) => item.id === current)

  // A route change leaves the layout mounted, so the list would stay open
  // over the page it just opened.
  useEffect(() => {
    if (details.current) details.current.open = false
  }, [pathname])

  return (
    <details ref={details} className={`group relative wide:hidden ${compact ? 'shrink-0' : ''}`}>
      <summary
        className={`flex min-h-12 cursor-pointer list-none items-center gap-3 rounded-full bg-surface text-body leading-[1.3] font-bold shadow-pill [&::-webkit-details-marker]:hidden ${
          compact ? 'p-1.5' : 'py-1.5 pr-2 pl-[18px]'
        }`}
      >
        {!compact && (
          <span lang={on ? lang : undefined} className="min-w-0 flex-1 truncate">
            {on ? (
              <>
                {on.num && <b className="mr-2 text-oxblood">{on.num}</b>}
                {on.label}
              </>
            ) : (
              heading
            )}
          </span>
        )}
        <span className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full bg-sunk px-3.5">
          {heading}
          <svg
            viewBox="0 0 12 12"
            aria-hidden
            className="size-3 fill-none stroke-current stroke-[1.6] transition-transform duration-120 [stroke-linecap:round] [stroke-linejoin:round] group-open:rotate-180 motion-reduce:transition-none"
          >
            <path d="M2.5 4.5 6 8l3.5-3.5" />
          </svg>
        </span>
      </summary>
      <nav
        aria-label={label}
        lang={lang}
        onClick={(event) => {
          if ((event.target as HTMLElement).closest('a') && details.current) details.current.open = false
        }}
        className={`mt-2 max-h-[min(70vh,560px)] overflow-auto rounded-card bg-surface p-2 shadow-card ${
          compact ? 'absolute top-full right-0 z-10 w-[min(320px,calc(100vw-60px))]' : ''
        }`}
      >
        <SideNavList groups={groups} current={current} hiddenIds={hiddenIds} />
      </nav>
    </details>
  )
}

/**
 * A section's two-column frame: the sidebar beside the page from `wide`, the
 * pill above it below `wide`. A layout puts it around its pages so the
 * sidebar stays mounted while the reader moves between them.
 *
 * `hideOn` is a pattern on the pathname for the pages that keep the whole
 * width to themselves (a Gate Quiz attempt); a string, because a layout is a
 * server component and a RegExp does not cross to the client.
 */
export function SideNavFrame({
  hideOn,
  children,
  ...nav
}: SideNavProps & { hideOn?: string; children: React.ReactNode }) {
  const pathname = usePathname()
  if (hideOn && new RegExp(hideOn).test(pathname)) return <>{children}</>
  return (
    <div className="wide:grid wide:grid-cols-[240px_minmax(0,896px)] wide:justify-center wide:gap-10">
      <SideNav {...nav} />
      {/* The pages centre their own column; beside the sidebar they start at
          its gap instead, so the sidebar does not move as the column's width
          changes from page to page. */}
      <div className="min-w-0 wide:[&>main]:ml-0">
        <div className="px-0.5 pb-sibling wide:hidden">
          <SideNavBar {...nav} />
        </div>
        {children}
      </div>
    </div>
  )
}
