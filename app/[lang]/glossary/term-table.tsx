'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'

import type { Language } from '@/lib/language'
import type { TermType } from '@/lib/psychology'

import { ExternalLink } from '../external-link'
import { SideNav, SideNavBar, type SideNavGroup } from '../side-nav'

export interface TableRow {
  /** The row's address on the table, `#<slug>`. */
  slug: string
  type: TermType
  typeLabel: string
  name: { primary: string; secondary: string; primaryLang: string; secondaryLang: string }
  /** A Principle's own page, the address a Learner pastes. */
  href?: string
  definition: { text: string; lang: string }
  /** Principles only: the sentence a Learner says in a review. */
  justification?: { text: string; lang: string }
  /** Other rows, linked by their address on this table. */
  related: { slug: string; text: string; lang: string }[]
  /** Where the platform teaches it: a Competency, a UX Psychology section. */
  taught: { kind: string; text: string; note?: string; href: string; lang: string }[]
  sources: { url: string; badges: string[]; titles: string[] }[]
}

export interface TableGroup {
  id: string
  /** Null when the class holds only this group, which then needs no heading. */
  name: string | null
  rows: TableRow[]
}

export interface TableCategory {
  id: string
  num: number
  name: string
  groups: TableGroup[]
}

export interface TableCopy {
  heading: string
  intro: string[]
  notice: string | null
  toc: string
  tocLabel: string
  search: string
  placeholder: string
  /** Holds `{n}`. */
  count: string
  empty: string
  columns: [string, string, string, string]
  filter: string
  all: string
  types: Record<TermType, string>
  justification: string
  related: string
  taught: string
  footer: [string, string, string]
}

const TYPES: TermType[] = ['principle', 'phenomenon', 'bias', 'method', 'element']

/** What a search looks in: both names, the definition, and the related names. */
const haystack = (row: TableRow) =>
  [
    row.name.primary,
    row.name.secondary,
    row.definition.text,
    row.justification?.text ?? '',
    ...row.related.map((r) => r.text),
    ...row.taught.map((t) => t.text),
  ]
    .join(' ')
    .toLowerCase()

/**
 * The term table: a search row that stays under the site header, holding the
 * search field, the type filter and the 목차 button; a two-level table of
 * contents; and per class, one card per group holding a four-column table
 * (용어, 정의, 관련, 출처). Below 760px a row stacks.
 *
 * Client-side because the search and the filter work as the reader types.
 * Every row is still rendered on the server, so the whole table is in the
 * page before any script runs.
 *
 * The search matches every word typed, in either language; the filter keeps
 * one type. A group with no match hides, and so does a class with no group
 * left, along with their contents entries. Typing while scrolled deep brings
 * the results back to just under the search row.
 *
 * A related term is a link to that row's address. If the search or the filter
 * is hiding the row, following the link clears both first, so the link never
 * lands on nothing.
 */
export function TermTable({ categories, copy, lang }: { categories: TableCategory[]; copy: TableCopy; lang: Language }) {
  const [query, setQuery] = useState('')
  const [type, setType] = useState<TermType | null>(null)
  const [target, setTarget] = useState<string | null>(null)
  const list = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)

  const rows = useMemo(() => categories.flatMap((c) => c.groups.flatMap((g) => g.rows)), [categories])
  const index = useMemo(() => new Map(rows.map((row) => [row.slug, haystack(row)])), [rows])
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const shown = (row: TableRow) =>
    (type === null || row.type === type) && words.every((word) => index.get(row.slug)!.includes(word))
  const matches = rows.filter(shown).length
  const emptyGroups = new Set(categories.flatMap((c) => c.groups.filter((g) => !g.rows.some(shown)).map((g) => g.id)))
  const emptyCategories = new Set(categories.filter((c) => c.groups.every((g) => emptyGroups.has(g.id))).map((c) => c.id))
  const hiddenIds = new Set([...emptyGroups, ...emptyCategories])

  // One sidebar group per class: the class's own row, numbered, then its
  // named groups indented under it. The group shares the class's id, so a
  // class the search and filter leave empty drops out whole.
  const toc: SideNavGroup[] = categories.map((c) => ({
    id: c.id,
    items: [
      { id: c.id, num: String(c.num), label: c.name },
      ...c.groups.filter((g) => g.name !== null).map((g) => ({ id: g.id, num: '', label: g.name!, depth: 1 as const })),
    ],
  }))
  const [term, definition, related, source] = copy.columns

  // The search row's height, for the rows' and groups' scroll margin: it is
  // one line on a wide screen and two on a phone, and the filter decides it.
  useEffect(() => {
    const element = bar.current
    if (!element) return
    const write = () => document.documentElement.style.setProperty('--sb', `${element.offsetHeight}px`)
    write()
    const observer = new ResizeObserver(write)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const afterRender = (then?: () => void) =>
    requestAnimationFrame(() => {
      dispatchEvent(new Event('toc:refresh'))
      if (then) then()
      else {
        const top = list.current?.getBoundingClientRect().top ?? 0
        const under = bar.current?.getBoundingClientRect().bottom ?? 0
        if (top < under) scrollTo(0, scrollY + top - under - 8)
      }
    })

  const onType = (value: string) => {
    setQuery(value)
    afterRender()
  }
  const onFilter = (value: TermType | null) => {
    setType(value)
    afterRender()
  }
  const go = (slug: string) => {
    const row = rows.find((r) => r.slug === slug)
    if (row && !shown(row)) {
      setQuery('')
      setType(null)
    }
    setTarget(slug)
    afterRender(() => {
      const element = document.getElementById(slug)
      if (!element) return
      history.pushState(null, '', `#${slug}`)
      element.scrollIntoView({ block: 'start' })
      element.focus({ preventScroll: true })
    })
  }

  const scrollMargin = { scrollMarginTop: 'calc(var(--sb, 64px) + 12px)' }

  return (
    <main className="mx-auto w-full max-w-[960px] wide:grid wide:max-w-[1240px] wide:grid-cols-[240px_minmax(0,960px)] wide:gap-10">
      <SideNav groups={toc} label={copy.tocLabel} heading={copy.toc} lang={lang} hiddenIds={hiddenIds} offset={130} />

      <div className="min-w-0 px-0.5">
        <header className="px-1.5 pt-1">
          <h1 className="font-serif text-headline-lg font-bold text-ink sm:text-display">{copy.heading}</h1>
          {copy.intro.map((paragraph, i) => (
            <p key={i} className={`max-w-measure text-body text-ink ${i === 0 ? 'mt-3' : 'mt-2'}`}>
              {paragraph}
            </p>
          ))}
          {copy.notice && <p className="mt-2 max-w-measure text-body font-bold text-ink">{copy.notice}</p>}
        </header>

        <div
          ref={bar}
          className="sticky top-(--hdr) z-10 mt-sibling flex flex-wrap items-center gap-2 py-2 in-data-scrolled:bg-white/32 in-data-scrolled:backdrop-blur-[22px] in-data-scrolled:backdrop-saturate-150"
        >
          <div className="relative min-w-0 flex-1 basis-[130px]">
            <label htmlFor="term-search" className="sr-only">
              {copy.search}
            </label>
            <input
              id="term-search"
              type="search"
              autoComplete="off"
              value={query}
              placeholder={copy.placeholder}
              onChange={(event) => onType(event.target.value)}
              className="min-h-12 w-full rounded-badge bg-sunk pr-14 pl-[18px] sm:pr-20 text-body text-ink shadow-pill placeholder:text-ink-2"
            />
            <output
              htmlFor="term-search"
              aria-live="polite"
              className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 sm:right-[18px] text-body-sm text-ink-2"
            >
              {copy.count.replace('{n}', String(matches))}
            </output>
          </div>
          <SideNavBar groups={toc} label={copy.tocLabel} heading={copy.toc} lang={lang} hiddenIds={hiddenIds} offset={130} compact />
          {/* The type filter, drawn as the language switcher's silhouette: a
              white pill of segments, the chosen one oxblood. One line always;
              where the words outgrow the screen it scrolls sideways rather
              than wrapping into a third line. */}
          <div
            role="group"
            aria-label={copy.filter}
            className="order-last flex w-full max-w-full gap-0.5 overflow-x-auto rounded-full bg-surface p-1 shadow-pill min-[760px]:order-none min-[760px]:w-auto"
          >
            {[null, ...TYPES].map((value) => (
              <button
                key={value ?? 'all'}
                type="button"
                aria-pressed={type === value}
                onClick={() => onFilter(value)}
                className={`min-h-10 shrink-0 grow rounded-full px-3 text-label font-bold whitespace-nowrap ${
                  type === value ? 'bg-oxblood text-white' : 'text-ink'
                }`}
              >
                {value === null ? copy.all : copy.types[value]}
              </button>
            ))}
          </div>
        </div>

        <div ref={list}>
          {categories.map((category) => (
            <section
              key={category.id}
              id={category.id}
              hidden={emptyCategories.has(category.id)}
              aria-labelledby={`${category.id}-h`}
              style={scrollMargin}
            >
              <h2
                id={`${category.id}-h`}
                className="mt-12 grid grid-cols-[34px_minmax(0,1fr)] items-baseline px-1.5 font-serif text-headline-lg font-bold text-ink sm:mt-16 sm:grid-cols-[44px_minmax(0,1fr)]"
              >
                <span aria-hidden className="font-normal text-ink-2">
                  {category.num}
                </span>
                {category.name}
              </h2>

              {category.groups.map((group) => (
                <div key={group.id} id={group.id} hidden={emptyGroups.has(group.id)} style={scrollMargin}>
                  {group.name !== null && (
                    <h3 className="mt-inset mb-sibling px-1.5 font-serif text-headline font-bold text-ink sm:pl-[50px]">
                      {group.name}
                    </h3>
                  )}
                  <div
                    className={`rounded-card bg-surface px-5 py-1 shadow-card min-[760px]:px-card min-[760px]:py-2 ${
                      group.name === null ? 'mt-sibling' : ''
                    }`}
                  >
                    <table className="block w-full border-collapse min-[760px]:table min-[760px]:table-fixed">
                      <colgroup className="hidden min-[760px]:table-column-group">
                        <col className="w-[20%]" />
                        <col />
                        <col className="w-[19%]" />
                        <col className="w-[24%]" />
                      </colgroup>
                      <thead className="hidden min-[760px]:table-header-group">
                        <tr>
                          {[term, definition, related, source].map((heading) => (
                            <th
                              key={heading}
                              scope="col"
                              className="pt-4 pr-3.5 pb-3 text-left text-label font-bold text-ink-2 last:pr-0"
                            >
                              {heading}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="block min-[760px]:table-row-group">
                        {group.rows.map((row) => (
                          <tr
                            key={row.slug}
                            id={row.slug}
                            tabIndex={-1}
                            hidden={!shown(row)}
                            style={scrollMargin}
                            className={`block border-t border-khaki/40 py-[18px] outline-none first:border-t-0 min-[760px]:table-row min-[760px]:py-0 min-[760px]:first:border-t ${
                              target === row.slug ? 'bg-sunk' : ''
                            }`}
                          >
                            <td className="block align-top min-[760px]:table-cell min-[760px]:border-t min-[760px]:border-khaki/40 min-[760px]:py-[18px] min-[760px]:pr-3.5">
                              <Name row={row} />
                            </td>
                            <td className="mt-3 block align-top min-[760px]:mt-0 min-[760px]:table-cell min-[760px]:border-t min-[760px]:border-khaki/40 min-[760px]:py-[18px] min-[760px]:pr-3.5">
                              <p lang={row.definition.lang} className="text-body text-ink">
                                {row.definition.text}
                              </p>
                              {row.justification && (
                                <div className="mt-3">
                                  <span className="block text-label font-bold text-ink-2">{copy.justification}</span>
                                  <p
                                    lang={row.justification.lang}
                                    className="mt-1 rounded-badge bg-sunk px-3.5 py-2.5 text-body-sm text-ink"
                                  >
                                    {row.justification.text}
                                  </p>
                                </div>
                              )}
                            </td>
                            <td className="mt-3 block align-top min-[760px]:mt-0 min-[760px]:table-cell min-[760px]:border-t min-[760px]:border-khaki/40 min-[760px]:py-[18px] min-[760px]:pr-3.5">
                              <Related row={row} copy={copy} go={go} />
                            </td>
                            <td className="mt-3 block align-top min-[760px]:mt-0 min-[760px]:table-cell min-[760px]:border-t min-[760px]:border-khaki/40 min-[760px]:py-[18px]">
                              <Sources sources={row.sources} lang={lang} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </section>
          ))}
        </div>

        {matches === 0 && (
          <div className="mt-12 rounded-card bg-surface p-5 shadow-card sm:p-card">
            <p className="text-body text-ink">{copy.empty}</p>
          </div>
        )}

        <div className="mt-12 rounded-card bg-surface p-5 text-body-sm text-ink-2 shadow-card sm:p-card">
          <p className="max-w-measure">
            {copy.footer[0]}
            <ExternalLink href="https://www.nngroup.com/" lang={lang} className="font-bold text-oxblood">
              {copy.footer[1]}
            </ExternalLink>
            {copy.footer[2]}
          </p>
        </div>
      </div>
    </main>
  )
}

function Name({ row }: { row: TableRow }) {
  const primary = (
    <span lang={row.name.primaryLang} className="block font-serif text-title font-bold break-keep">
      {row.name.primary}
    </span>
  )
  return (
    <>
      {row.href ? (
        <Link href={row.href} className="text-ink underline decoration-khaki decoration-1 underline-offset-4">
          {primary}
        </Link>
      ) : (
        <span className="text-ink">{primary}</span>
      )}
      <span
        lang={row.name.secondaryLang}
        className={`mt-1 block font-bold text-ink-2 ${
          row.name.secondaryLang === 'en' ? 'text-micro uppercase' : 'text-label'
        }`}
      >
        {row.name.secondary}
      </span>
      <span className="chip-sunk mt-2 inline-block">{row.typeLabel}</span>
    </>
  )
}

function Related({ row, copy, go }: { row: TableRow; copy: TableCopy; go: (slug: string) => void }) {
  return (
    <div className="grid gap-3 text-body-sm">
      {row.related.length > 0 && (
        <div>
          <span className="block text-label font-bold text-ink-2">{copy.related}</span>
          <ul className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
            {row.related.map((item) => (
              <li key={item.slug}>
                <a
                  href={`#${item.slug}`}
                  lang={item.lang}
                  onClick={(event) => {
                    event.preventDefault()
                    go(item.slug)
                  }}
                  className="font-bold text-oxblood"
                >
                  {item.text}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      {row.taught.length > 0 && (
        <div>
          <span className="block text-label font-bold text-ink-2">{copy.taught}</span>
          <ul className="mt-1 grid gap-1">
            {row.taught.map((item) => (
              <li key={item.href}>
                <span className="text-ink-2">{item.kind} </span>
                <Link href={item.href} className="font-bold text-oxblood">
                  <span lang={item.lang}>{item.text}</span>
                  {item.note && <span className="font-normal"> · {item.note}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

function Sources({ sources, lang }: { sources: TableRow['sources']; lang: Language }) {
  return (
    <ul className="grid gap-3">
      {sources.map((source) => (
        <li key={source.url} className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
          {source.badges.map((badge) => (
            <span key={badge} className="chip-sunk">
              {badge}
            </span>
          ))}
          {/* The address is printed, not only linked, so it survives being
              copied out as text. */}
          <ExternalLink
            href={source.url}
            lang={lang}
            arrow={false}
            className="basis-full text-body-sm font-bold break-all text-oxblood"
          >
            {source.url}
          </ExternalLink>
          {source.titles.map((title) => (
            <span key={title} lang="en" className="basis-full text-body-sm text-ink-2">
              {title}
            </span>
          ))}
        </li>
      ))}
    </ul>
  )
}
