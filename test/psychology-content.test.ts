import { join } from 'node:path'

import { expect, test } from 'vitest'

import { loadContent } from '../lib/content'
import { drawReview, psychologyCourse, psychologyProblems, termGroups } from '../lib/psychology'

/**
 * The UX Psychology course and the psychology terms, as data (ADR-0013). No
 * server: these read `content/psychology/*.json` through the same module the
 * pages import.
 */

const { glossary } = loadContent(join(__dirname, '..', 'content'))

test('the psychology content is sound against the Principle Glossary', () => {
  expect(psychologyProblems(new Set(glossary.map((entry) => entry.slug)))).toEqual([])
})

test('the course is nine sections, 36 articles and two questions per article', () => {
  expect(psychologyCourse.map((section) => section.id)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8])
  const articles = psychologyCourse.flatMap((section) => section.articles)
  expect(articles.map((article) => article.n)).toEqual(Array.from({ length: 36 }, (_, i) => i + 1))
  expect(articles.every((article) => article.questions.length === 2)).toBe(true)
})

test('the right answer is spread evenly over the four positions, so position gives nothing away', () => {
  const counts = [0, 0, 0, 0]
  for (const question of psychologyCourse.flatMap((s) => s.articles.flatMap((a) => a.questions))) counts[question.answer]++
  expect(counts).toEqual([18, 18, 18, 18])
})

test('the term table holds 86 rows: every Principle once, and 55 psychology terms', () => {
  const entries = termGroups.flatMap((group) => group.entries)
  expect(entries).toHaveLength(86)
  expect(entries.filter((entry) => entry.principle).length).toBe(glossary.length)
  expect(entries.filter((entry) => !entry.principle).length).toBe(55)
  expect(termGroups.filter((group) => group.numbered).map((group) => group.id)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8])
})

test('a review block draws three questions from earlier sections only', () => {
  const sectionOf = new Map(psychologyCourse.flatMap((s) => s.articles.flatMap((a) => a.questions.map((q) => [q.id, s.id]))))
  const review = drawReview()
  expect(review[0]).toBeUndefined()
  for (const section of psychologyCourse.slice(1)) {
    expect(review[section.id]).toHaveLength(3)
    for (const pick of review[section.id]) {
      expect(sectionOf.get(pick.id)!).toBeLessThan(section.id)
      expect([...pick.order].sort()).toEqual([0, 1, 2, 3])
    }
  }
})

test('the Korean text carries none of the marks the writing convention rules out', () => {
  const text = JSON.stringify({ psychologyCourse, termGroups })
  for (const mark of ['「', '」', '『', '』', '—']) expect(text.includes(mark), mark).toBe(false)
})
