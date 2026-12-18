import { randomBytes } from 'node:crypto'
import { join } from 'node:path'

import { expect, test } from 'vitest'

import { loadContent } from '../lib/content'
import { BASE_URL } from './config'
import { sessionCookieFor } from './db'
import { visibleText } from './html'

/**
 * The Principle Glossary's own pages (2026-12-18). PRODUCT.md calls the
 * Glossary a working tool a Learner pastes into a pull request, and until
 * this date it had no page: its justification sentences were never shown and
 * there was no address to paste.
 */

const { glossary } = loadContent(join(__dirname, '..', 'content'))

function freshLearner(): string {
  return `learner-${randomBytes(6).toString('hex')}@aisahub.com`
}

test('the Glossary shows every entry with both names, its definition, its justification sentence and its source', async () => {
  const cookie = await sessionCookieFor(freshLearner())

  for (const lang of ['en', 'ko'] as const) {
    const other = lang === 'en' ? 'ko' : 'en'
    const response = await fetch(`${BASE_URL}/${lang}/glossary`, { headers: { cookie } })
    expect(response.status).toBe(200)
    const html = await response.text()
    const text = visibleText(html)

    for (const entry of glossary) {
      expect(text, `${lang} ${entry.slug}`).toContain(visibleText(entry.name[lang]))
      expect(text, `${lang} ${entry.slug}`).toContain(visibleText(entry.name[other]))
      expect(text, `${lang} ${entry.slug}`).toContain(visibleText(entry.definition[lang]))
      expect(text, `${lang} ${entry.slug}`).toContain(visibleText(entry.justification[lang]))
      // The address is printed, not only linked, so it survives being copied
      // out as text.
      expect(text, `${lang} ${entry.slug}`).toContain(entry.source)
      expect(html, `${lang} ${entry.slug}`).toContain(`href="/${lang}/glossary/${entry.slug}"`)
    }
  }
})

test("an entry's own address shows it in both languages, so a link pasted in either one reaches the other's reader", async () => {
  const cookie = await sessionCookieFor(freshLearner())
  const entry = glossary[0]

  const html = await (await fetch(`${BASE_URL}/ko/glossary/${entry.slug}`, { headers: { cookie } })).text()
  const text = visibleText(html)

  for (const lang of ['en', 'ko'] as const) {
    expect(text).toContain(visibleText(entry.name[lang]))
    expect(text).toContain(visibleText(entry.definition[lang]))
    expect(text).toContain(visibleText(entry.justification[lang]))
  }
  expect(text).toContain(entry.source)
  // The English card says what it is in English; its `lang` is truthful.
  expect(html).toMatch(/<section[^>]*lang="en"/)
})

test('the language switcher on an entry goes to the same entry, not to the Glossary', async () => {
  const cookie = await sessionCookieFor(freshLearner())
  const entry = glossary[0]

  const html = await (await fetch(`${BASE_URL}/en/glossary/${entry.slug}`, { headers: { cookie } })).text()

  expect(html).toContain(`href="/ko/glossary/${entry.slug}"`)
})

test('a Principle the Glossary does not hold is not a page', async () => {
  const cookie = await sessionCookieFor(freshLearner())

  const response = await fetch(`${BASE_URL}/en/glossary/not-a-principle`, { headers: { cookie } })

  expect(response.status).toBe(404)
})

test('the Glossary is signed-in only, like every other surface', async () => {
  for (const path of ['/en/glossary', `/en/glossary/${glossary[0].slug}`]) {
    const response = await fetch(`${BASE_URL}${path}`, { redirect: 'manual' })
    expect(response.status, path).toBeGreaterThanOrEqual(300)
    expect(response.status, path).toBeLessThan(400)
    expect(response.headers.get('location'), path).toMatch(/\/en\/signin$/)
  }
})
