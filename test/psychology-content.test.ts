import { join } from 'node:path'

import { expect, test } from 'vitest'

import { loadContent } from '../lib/content'
import {
  drawReview,
  psychologyCourse,
  psychologyProblems,
  relatedTerms,
  termCategories,
  termEntries,
  termSlug,
  termType,
} from '../lib/psychology'

/**
 * The UX Psychology course and the term table's own rows, as data (ADR-0013).
 * No server: these read `content/psychology/*.json` through the same module
 * the pages import.
 */

const { glossary, competencies } = loadContent(join(__dirname, '..', 'content'))

test('the psychology content is sound against the Principle Glossary and the Competencies', () => {
  expect(
    psychologyProblems(new Set(glossary.map((entry) => entry.slug)), new Set(competencies.map((c) => c.slug))),
  ).toEqual([])
})

test('the course is eleven sections, 49 articles numbered in order and two questions per article', () => {
  expect(psychologyCourse.map((section) => section.id)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
  const articles = psychologyCourse.flatMap((section) => section.articles)
  expect(articles.map((article) => article.n)).toEqual(Array.from({ length: 49 }, (_, i) => i + 1))
  expect(articles.every((article) => article.questions.length === 2)).toBe(true)
  // Each URL once: one NN/g page is one article.
  expect(new Set(articles.map((article) => article.url)).size).toBe(articles.length)
})

test('every Competency has a section behind it, so every Competency page can link to one', () => {
  for (const competency of competencies) {
    expect(psychologyCourse.some((section) => section.competencies.includes(competency.slug)), competency.slug).toBe(true)
  }
})

test('the right answer is spread over the four positions, so position gives nothing away', () => {
  const counts = [0, 0, 0, 0]
  for (const question of psychologyCourse.flatMap((s) => s.articles.flatMap((a) => a.questions))) counts[question.answer]++
  expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1)
})

test('the term table holds 135 rows in five classes: every Principle once, 71 psychology terms and 33 UI elements', () => {
  expect(termCategories.map((category) => category.id)).toEqual(['cognition', 'design', 'bias', 'methods', 'elements'])
  expect(termEntries).toHaveLength(135)
  expect(termEntries.filter((entry) => entry.principle).length).toBe(glossary.length)
  const types = termCategories.flatMap((category) => category.groups.flatMap((group) => group.entries.map((entry) => termType(entry, category))))
  expect(types.filter((type) => type === 'element').length).toBe(33)
  expect(termEntries.filter((entry) => !entry.principle).length).toBe(104)
  // Every class and group is named in both languages, for the two pages' headings.
  for (const category of termCategories) {
    expect(category.name.ko && category.name.en, category.id).toBeTruthy()
    for (const group of category.groups) expect(group.name.ko && group.name.en, group.id).toBeTruthy()
  }
})

test('a related term is linked both ways and never to itself', () => {
  const related = relatedTerms()
  for (const [slug, others] of related) {
    expect(others, slug).not.toContain(slug)
    for (const other of others) expect(related.get(other), `${other} -> ${slug}`).toContain(slug)
  }
  // The pairs a review most often confuses are linked.
  expect(related.get('toggle-switch')).toContain('checkbox')
  expect(related.get('dropdown-list')).toContain('combo-box')
  expect(related.get('modal-dialog')).toContain('nonmodal-dialog')
  expect(new Set(termEntries.map(termSlug)).size).toBe(termEntries.length)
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
  const text = JSON.stringify({ psychologyCourse, termCategories })
  for (const mark of ['「', '」', '『', '』', '—']) expect(text.includes(mark), mark).toBe(false)
})
