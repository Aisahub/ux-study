'use client'

import { useEffect, useRef, useState } from 'react'

export interface TocItem {
  /** The id of the section element the item jumps to. */
  id: string
  /** The section's number, printed before its name; empty for an unnumbered group. */
  num: string
  name: string
  /** 1 for a second-level entry, set under its parent and indented. */
  depth?: 1
}

/**
 * The id of the section the reader is in: the last one whose top has passed
 * the sticky header (plus `offset`). Sections that are `hidden` — the term
 * table's search hides whole groups — are skipped.
 */
function useCurrentSection(ids: string[], offset: number): string {
  const [current, setCurrent] = useState('')
  useEffect(() => {
    const tick = () => {
      const hdr = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr')) || 64
      let on = ''
      for (const id of ids) {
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
    // The term table's search hides groups without scrolling, so it asks too.
    addEventListener('toc:refresh', tick)
    return () => {
      removeEventListener('scroll', tick)
      removeEventListener('resize', tick)
      removeEventListener('toc:refresh', tick)
    }
  }, [ids, offset])
  return current
}

function TocList({ items, current, hiddenIds }: { items: TocItem[]; current: string; hiddenIds?: Set<string> }) {
  return (
    <ul className="grid gap-0.5">
      {items.map((item) =>
        hiddenIds?.has(item.id) ? null : (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              aria-current={current === item.id ? 'location' : undefined}
              className={`grid min-h-11 grid-cols-[22px_minmax(0,1fr)] items-center rounded-full py-2 pr-3.5 leading-[1.35] ${
                item.depth ? 'pl-9 text-body-sm' : 'pl-3.5 text-body'
              } ${
                current === item.id
                  ? 'bg-surface font-bold text-ink shadow-pill'
                  : 'text-ink-2 hover:bg-white/60'
              }`}
            >
              <b className={current === item.id ? 'text-oxblood' : ''}>{item.num}</b>
              <span>{item.name}</span>
            </a>
          </li>
        ),
      )}
    </ul>
  )
}

/**
 * The left table of contents, from `wide` (1100px) up: sticky just under the
 * site header, the current section a white pill with an oxblood number.
 * Hidden below `wide`, where `TocBar` takes over.
 */
export function TocAside({
  items,
  label,
  heading,
  offset = 40,
  hiddenIds,
  lang,
}: {
  items: TocItem[]
  label: string
  heading: string
  offset?: number
  hiddenIds?: Set<string>
  lang?: string
}) {
  const current = useCurrentSection(
    items.map((item) => item.id),
    offset,
  )
  return (
    <aside className="hidden wide:sticky wide:top-(--hdr) wide:block wide:max-h-[calc(100dvh-var(--hdr))] wide:self-start wide:overflow-auto wide:py-inset">
      <nav aria-label={label}>
        <span className="block px-3.5 pb-2.5 text-label font-bold text-ink-2">{heading}</span>
        <div lang={lang}>
          <TocList items={items} current={current} hiddenIds={hiddenIds} />
        </div>
      </nav>
    </aside>
  )
}

/**
 * The same table of contents below `wide`: a white pill naming the current
 * section, with a 목차 button that opens the whole list under it. A native
 * `<details>`, so it opens with JavaScript off and tells a screen reader its
 * state; following a link closes it.
 */
export function TocBar({
  items,
  label,
  heading,
  offset = 40,
  hiddenIds,
  lang,
  compact = false,
}: {
  items: TocItem[]
  label: string
  heading: string
  offset?: number
  hiddenIds?: Set<string>
  lang?: string
  /** Only the button, for a row that already holds something else (the term table's search). */
  compact?: boolean
}) {
  const current = useCurrentSection(
    items.map((item) => item.id),
    offset,
  )
  const details = useRef<HTMLDetailsElement>(null)
  const on = items.find((item) => item.id === current)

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
                {on.name}
              </>
            ) : (
              heading
            )}
          </span>
        )}
        <span className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-sunk px-3.5">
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
        <TocList items={items} current={current} hiddenIds={hiddenIds} />
      </nav>
    </details>
  )
}
