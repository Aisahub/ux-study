'use client'

import Link from 'next/link'
import { useMemo, useRef, useState } from 'react'

import { TocAside, TocBar, type TocItem } from '../section-toc'

export interface TableRow {
  key: string
  name: { primary: string; secondary: string; primaryLang: string; secondaryLang: string }
  /** A Principle's own page, the address a Learner pastes. */
  href?: string
  definition: { text: string; lang: string }
  related: { kind: string; text: string; href?: string; lang: string }[]
  sources: { url: string; badges: string[]; titles: string[] }[]
}

export interface TableGroup {
  id: string
  /** The course section number, for the first nine groups. */
  num: number | null
  name: string
  rows: TableRow[]
}

export interface TableCopy {
  heading: string
  intro: string
  toc: string
  tocLabel: string
  search: string
  placeholder: string
  /** Holds `{n}`. */
  count: string
  empty: string
  columns: [string, string, string, string]
  /** Holds `{n}`. */
  sectionPrefix: string
  answerSection: string
  footer: [string, string, string]
  psychologyHref: string
}

/** What a search looks in: both names, the definition, and the related names. */
const haystack = (row: TableRow) =>
  [row.name.primary, row.name.secondary, row.definition.text, ...row.related.map((r) => r.text)].join(' ').toLowerCase()

/**
 * The term table: a search row that stays under the site header, a table of
 * contents, and one card per topic holding a four-column table (용어, 정의,
 * 관련, 출처). Below 760px a row stacks, and its related items move under the
 * name.
 *
 * Client-side because the search filters as the reader types. Every row is
 * still rendered on the server, so the whole table is in the page before any
 * script runs and a search engine-less reader with JavaScript off reads it all.
 *
 * The search matches every word typed, in either language. A topic with no
 * match hides along with its contents entry. Typing while scrolled deep
 * brings the results back to just under the search row, because the page
 * shrinking under the reader otherwise leaves them looking at nothing.
 */
export function TermTable({ groups, copy }: { groups: TableGroup[]; copy: TableCopy }) {
  const [query, setQuery] = useState('')
  const list = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)

  const index = useMemo(() => new Map(groups.flatMap((g) => g.rows.map((row) => [row.key, haystack(row)]))), [groups])
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const shown = (row: TableRow) => words.every((word) => index.get(row.key)!.includes(word))
  const total = groups.reduce((n, g) => n + g.rows.length, 0)
  const matches = words.length ? groups.reduce((n, g) => n + g.rows.filter(shown).length, 0) : total
  const emptyGroups = new Set(groups.filter((g) => !g.rows.some(shown)).map((g) => g.id))

  const toc: TocItem[] = groups.map((g) => ({ id: g.id, num: g.num === null ? '' : String(g.num), name: g.name }))
  const [term, definition, related, source] = copy.columns

  const onType = (value: string) => {
    setQuery(value)
    requestAnimationFrame(() => {
      dispatchEvent(new Event('toc:refresh'))
      const top = list.current?.getBoundingClientRect().top ?? 0
      const under = bar.current?.getBoundingClientRect().bottom ?? 0
      if (top < under) scrollTo(0, scrollY + top - under - 8)
    })
  }

  return (
    <main className="mx-auto w-full max-w-[960px] wide:grid wide:max-w-[1240px] wide:grid-cols-[240px_minmax(0,960px)] wide:gap-10">
      <TocAside items={toc} label={copy.tocLabel} heading={copy.toc} lang="ko" hiddenIds={emptyGroups} offset={130} />

      <div className="min-w-0 px-0.5">
        <h1 className="px-1.5 pt-1 font-serif text-headline-lg font-bold text-ink sm:text-display">{copy.heading}</h1>
        <div className="mt-inset rounded-card bg-surface p-5 shadow-card sm:p-card">
          <p className="max-w-measure text-body text-ink">{copy.intro}</p>
        </div>

        <div
          ref={bar}
          className="sticky top-(--hdr) z-10 mt-sibling flex items-center gap-2 bg-white/32 py-2 backdrop-blur-[22px] backdrop-saturate-150"
        >
          <div className="relative min-w-0 flex-1">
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
          <TocBar items={toc} label={copy.tocLabel} heading={copy.toc} lang="ko" hiddenIds={emptyGroups} offset={130} compact />
        </div>

        <div ref={list}>
          {groups.map((group) => (
            <section
              key={group.id}
              id={group.id}
              hidden={emptyGroups.has(group.id)}
              // The root already clears the header; this clears the search row.
              className="scroll-mt-16"
            >
              <header className="mt-11 mb-sibling grid grid-cols-[34px_minmax(0,1fr)] items-baseline px-1.5 sm:mt-14 sm:grid-cols-[44px_minmax(0,1fr)]">
                {group.num !== null && (
                  <span aria-hidden className="font-serif text-headline-lg text-ink-2">
                    {group.num}
                  </span>
                )}
                <h2
                  lang="ko"
                  className={`font-serif text-headline-lg font-bold text-ink ${group.num === null ? 'col-span-2' : ''}`}
                >
                  {group.num !== null && (
                    <span className="sr-only">{copy.sectionPrefix.replace('{n}', String(group.num))}</span>
                  )}
                  {group.name}
                </h2>
                {group.num !== null && (
                  <p className="col-start-2 text-body-sm">
                    <Link
                      href={`${copy.psychologyHref}#s${group.num}`}
                      className="inline-flex min-h-11 items-center font-bold text-oxblood"
                    >
                      {copy.answerSection}
                    </Link>
                  </p>
                )}
              </header>

              <div className="rounded-card bg-surface px-5 py-1 shadow-card min-[760px]:px-card min-[760px]:py-2">
                <table className="block w-full border-collapse min-[760px]:table min-[760px]:table-fixed">
                  <colgroup className="hidden min-[760px]:table-column-group">
                    <col className="w-[20%]" />
                    <col />
                    <col className="w-[16%]" />
                    <col className="w-[27%]" />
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
                        key={row.key}
                        hidden={!shown(row)}
                        className="block border-t border-khaki/40 py-[18px] first:border-t-0 min-[760px]:table-row min-[760px]:py-0 min-[760px]:first:border-t"
                      >
                        <td className="block align-top min-[760px]:table-cell min-[760px]:border-t min-[760px]:border-khaki/40 min-[760px]:py-[18px] min-[760px]:pr-3.5">
                          <Name row={row} />
                          <Related items={row.related} className="mt-2.5 flex flex-wrap gap-x-3.5 gap-y-1 min-[760px]:hidden" inline />
                        </td>
                        <td className="mt-3 block align-top min-[760px]:mt-0 min-[760px]:table-cell min-[760px]:border-t min-[760px]:border-khaki/40 min-[760px]:py-[18px] min-[760px]:pr-3.5">
                          <p lang={row.definition.lang} className="text-body text-ink">
                            {row.definition.text}
                          </p>
                        </td>
                        <td className="hidden align-top min-[760px]:table-cell min-[760px]:border-t min-[760px]:border-khaki/40 min-[760px]:py-[18px] min-[760px]:pr-3.5">
                          <Related items={row.related} className="grid gap-2" />
                        </td>
                        <td className="mt-3 block align-top min-[760px]:mt-0 min-[760px]:table-cell min-[760px]:border-t min-[760px]:border-khaki/40 min-[760px]:py-[18px]">
                          <Sources sources={row.sources} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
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
            <a
              href="https://www.nngroup.com/topic/psychology-and-ux/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-oxblood"
            >
              {copy.footer[1]}
            </a>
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
    </>
  )
}

function Related({ items, className, inline = false }: { items: TableRow['related']; className: string; inline?: boolean }) {
  return (
    <ul className={`text-body-sm ${className}`}>
      {items.map((item, i) => (
        <li key={i} className={inline ? 'flex items-baseline gap-1.5' : ''}>
          <span className={`text-label font-bold text-ink-2 ${inline ? '' : 'block'}`}>{item.kind}</span>
          {item.href ? (
            <Link href={item.href} lang={item.lang} className="font-bold text-oxblood">
              {item.text}
            </Link>
          ) : (
            <span lang={item.lang}>{item.text}</span>
          )}
        </li>
      ))}
    </ul>
  )
}

function Sources({ sources }: { sources: TableRow['sources'] }) {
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
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="basis-full text-body-sm font-bold break-all text-oxblood"
          >
            {source.url}
          </a>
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
