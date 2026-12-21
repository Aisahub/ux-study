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
 * a review question's source article. An internal link must reach a page that
 * answers and, when it names a fragment, an element with that id on it; an
 * external one must open in a new tab and say so to a screen reader; and an
 * address printed as text must be the link itself.
 */

const { competencies, glossary } = loadContent(join(__dirname, '..', 'content'))
const LANGS = ['ko', 'en'] as const

/** The internal references this check follows: the reading pages, not the app's other routes. */
const READING = /^\/(ko|en)\/(glossary(\/[a-z0-9-]+)?|psychology|learn(\/[a-z0-9-]+)?)$/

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

async function checkPage(path: string) {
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
    if (!READING.test(target)) continue
    const landing = await page(target)
    if (landing.status !== 200) problems.push(`${href}: ${landing.status}`)
    else if (fragment && !landing.html.includes(`id="${fragment}"`)) problems.push(`${href}: no id="${fragment}"`)
  }

  // An address shown as text is the link: nothing outside an <a> reads https://.
  if (visibleText(markup.replace(/<a\b[\s\S]*?<\/a>/g, ' ')).includes('https://')) {
    problems.push('an address printed outside a link')
  }
  expect(problems, path).toEqual([])
  return anchors.length
}

for (const lang of LANGS) {
  test(`every reference on /${lang}/glossary and /${lang}/psychology lands`, async () => {
    for (const path of [`/${lang}/glossary`, `/${lang}/psychology`]) expect(await checkPage(path)).toBeGreaterThan(100)
  })

  test(`every reference on the /${lang} Competency pages and Glossary entries lands`, async () => {
    const paths = [
      `/${lang}/learn`,
      ...competencies.map((competency) => `/${lang}/learn/${competency.slug}`),
      ...glossary.map((entry) => `/${lang}/glossary/${entry.slug}`),
    ]
    // Fetched together, then checked: the pages share one session and one
    // cache, so a target already fetched as a page is not fetched again.
    await Promise.all(paths.map(page))
    for (const path of paths) await checkPage(path)
  })
}
