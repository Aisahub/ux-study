import { randomBytes } from 'node:crypto'
import { join } from 'node:path'

import { expect, test } from 'vitest'

import { loadContent } from '../lib/content'
import { BASE_URL } from './config'
import { sessionCookieFor } from './db'
import { visibleText } from './html'

/**
 * Every reference on the reading pages is a link that lands (2026-12-21): a
 * related term, a 배우는 곳, a section's Stage, a Competency's psychology line,
 * a review question's source article. An internal link must name one of the
 * reading pages and, when it names a fragment, an element with that id on it;
 * an external one must open in a new tab and say so to a screen reader; and an
 * address printed as text must be the link itself.
 *
 * One test per page, so no test waits on more than four requests: its own
 * page, and at most the three pages a fragment can point into (the term table,
 * the course and the overview), each fetched once for the whole file. A link
 * without a fragment is checked against the list of reading pages rather than
 * fetched: every page on that list is a test of its own here, which fails
 * unless that page answers 200. CI runs this suite about 2.5 times slower than
 * a laptop, and a test that walked every link in turn timed out there.
 */

const { competencies, glossary } = loadContent(join(__dirname, '..', 'content'))
const LANGS = ['ko', 'en'] as const

const readingPages = (lang: string) => [
  `/${lang}/glossary`,
  `/${lang}/psychology`,
  `/${lang}/learn`,
  ...competencies.map((competency) => `/${lang}/learn/${competency.slug}`),
  ...glossary.map((entry) => `/${lang}/glossary/${entry.slug}`),
]
const READING = new Set(LANGS.flatMap(readingPages))
/** The internal links this check follows: the reading pages' address space, not the app's other routes. */
const IN_SCOPE = /^\/(ko|en)\/(glossary|psychology|learn)(\/[^/]+)?$/

let cookie: Promise<string> | undefined
const session = () => (cookie ??= sessionCookieFor(`learner-${randomBytes(6).toString('hex')}@aisahub.com`))

const pages = new Map<string, Promise<{ status: number; html: string }>>()
function page(path: string) {
  if (!pages.has(path)) {
    pages.set(
      path,
      session().then(async (c) => {
        const response = await fetch(`${BASE_URL}${path}`, { headers: { cookie: c }, redirect: 'manual' })
        return { status: response.status, html: await response.text() }
      }),
    )
  }
  return pages.get(path)!
}

const withoutScripts = (html: string) => html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
const decode = (href: string) => href.replace(/&amp;/g, '&')

for (const lang of LANGS) {
  for (const path of readingPages(lang)) {
    test(`every reference on ${path} lands`, async () => {
      const { status, html } = await page(path)
      expect(status, path).toBe(200)
      const markup = withoutScripts(html)
      const anchors = [...markup.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)]
      const problems: string[] = []

      for (const [, attributes, inner] of anchors) {
        const href = decode(/\shref="([^"]*)"/.exec(attributes)?.[1] ?? '')
        if (/^https?:/.test(href)) {
          if (!/\starget="_blank"/.test(attributes)) problems.push(`${href}: not a new tab`)
          if (!/\srel="noopener noreferrer"/.test(attributes)) problems.push(`${href}: rel`)
          if (!/class="sr-only"/.test(inner)) problems.push(`${href}: no "opens in a new tab" for a screen reader`)
          continue
        }
        const [target, fragment] = href.startsWith('#') ? [path, href.slice(1)] : href.split('#')
        if (!IN_SCOPE.test(target)) continue
        if (!READING.has(target)) {
          problems.push(`${href}: not a reading page`)
          continue
        }
        if (!fragment) continue
        const landing = target === path ? html : (await page(target)).html
        if (!landing.includes(`id="${fragment}"`)) problems.push(`${href}: no id="${fragment}"`)
      }

      // An address shown as text is the link: nothing outside an <a> reads https://.
      if (visibleText(markup.replace(/<a\b[\s\S]*?<\/a>/g, ' ')).includes('https://')) {
        problems.push('an address printed outside a link')
      }
      expect(problems, path).toEqual([])
      expect(anchors.length, path).toBeGreaterThan(0)
    })
  }
}
