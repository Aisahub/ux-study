import { randomBytes } from 'node:crypto'

import { expect, test } from 'vitest'

import { psychologyCourse } from '../lib/psychology'
import { BASE_URL } from './config'
import { sessionCookieFor } from './db'
import { visibleText } from './html'

/**
 * The UX Psychology page, /<lang>/psychology (ADR-0013, ADR-0014).
 */

function freshLearner(): string {
  return `learner-${randomBytes(6).toString('hex')}@aisahub.com`
}

test('the course page shows every section, article and question, each article linked to NN/g', async () => {
  const cookie = await sessionCookieFor(freshLearner())
  const response = await fetch(`${BASE_URL}/ko/psychology`, { headers: { cookie } })
  expect(response.status).toBe(200)
  const html = await response.text()
  const text = visibleText(html)

  for (const section of psychologyCourse) {
    expect(html).toContain(`id="s${section.id}"`)
    expect(text).toContain(section.name)
    for (const article of section.articles) {
      expect(html, article.title).toContain(`href="${article.url}"`)
      expect(text, article.title).toContain(visibleText(article.summary))
      for (const question of article.questions) {
        expect(text, question.id).toContain(visibleText(question.stem))
        for (const option of question.options) expect(text, question.id).toContain(visibleText(option))
      }
    }
  }
  // One review block per section from 1 on.
  expect(text.match(/복습 문항 3개/g)).toHaveLength(psychologyCourse.length - 1)
  // The intro opens on what the course is for, and counts what it holds.
  const articles = psychologyCourse.reduce((n, section) => n + section.articles.length, 0)
  expect(text).toContain('UX 원칙이 왜 통하는지')
  expect(text).toContain(`NN/g 아티클 ${articles}편을 ${psychologyCourse.length}개 섹션으로`)
  // Under each heading, the Stage it supports and its Competencies, linked.
  expect(text).toContain('UX 실무 1단계')
  expect(text).toContain('UX 실무 3단계')
  for (const section of psychologyCourse) {
    for (const slug of section.competencies) expect(html, `${section.id} ${slug}`).toContain(`href="/ko/learn/${slug}"`)
  }
})

test('the explanation is not in the page until a question is answered', async () => {
  const cookie = await sessionCookieFor(freshLearner())
  const text = visibleText(await (await fetch(`${BASE_URL}/ko/psychology`, { headers: { cookie } })).text())

  expect(text).not.toContain(visibleText(psychologyCourse[0].articles[0].questions[0].explanation))
})

test('an English reader gets the Korean course with an English frame that says so, and the switcher goes to its counterpart', async () => {
  const cookie = await sessionCookieFor(freshLearner())
  const html = await (await fetch(`${BASE_URL}/en/psychology`, { headers: { cookie } })).text()
  const text = visibleText(html)

  expect(text).toContain('This course is in Korean only for now')
  expect(text).toContain(visibleText(psychologyCourse[1].articles[0].summary))
  expect(html).toMatch(/<h2[^>]*lang="ko"/)
  expect(html).toContain('href="/ko/psychology"')
})

test('the course page is behind sign-in like every surface', async () => {
  const response = await fetch(`${BASE_URL}/en/psychology`, { redirect: 'manual' })
  expect(response.status).toBeGreaterThanOrEqual(300)
  expect(response.status).toBeLessThan(400)
})
