import { randomBytes } from 'node:crypto'
import { join } from 'node:path'

import { eq } from 'drizzle-orm'
import { expect, test } from 'vitest'

import { loadContent, practicePageOf } from '../lib/content'
import { elementLabels } from '../lib/element-label'
import { BASE_URL } from './config'
import { schema, sessionCookieFor, testDb } from './db'
import { visibleText } from './html'
import { TRANSLATIONESE } from './korean'

/**
 * The remaining Learner and Maintainer surfaces: My page (#26, #54), the
 * allowlist interface (#13), the Findings library (#25) and the two
 * dashboard halves (#27, #28). What is tested is above all who can see what
 * — every one of these tickets has a boundary criterion.
 */

const content = loadContent(join(__dirname, '..', 'content'))
const { competencies, config, items } = content
const practicePage = practicePageOf(content, 1)!

function freshLearner(): string {
  return `learner-${randomBytes(6).toString('hex')}@aisahub.com`
}

/** An Indonesia-cohort address: personal, not on the Workspace domain. */
function freshPersonal(): string {
  return `learner-${randomBytes(6).toString('hex')}@gmail.com`
}

async function allow(email: string, isMaintainer = false) {
  await testDb.insert(schema.allowlist).values({ pattern: email, isMaintainer }).onConflictDoNothing()
}

async function submittedReport(email: string, elements: string[]) {
  const [report] = await testDb.insert(schema.reports).values({ email, stage: 1, submittedAt: new Date() }).returning()
  for (const element of elements) {
    await testDb.insert(schema.findings).values({
      reportId: report.id,
      element,
      principle: practicePage.defects.find((defect) => defect.element === element)?.principle ?? 'contrast',
      description: `The visitor cannot act on ${element}.`,
      fix: 'Make it visible.',
    })
  }
  return report
}

// ------------------------------------------------------ the shell's navigation

test('a signed-out visitor is offered no navigation — there is nowhere to go yet', async () => {
  const html = await (await fetch(`${BASE_URL}/en/signin`)).text()

  expect(html).not.toContain('href="/en/me"')
  expect(html).not.toContain('href="/en/learn"')
})

test('a signed-in Learner can reach the overview and their own progress from anywhere', async () => {
  const cookie = await sessionCookieFor(freshLearner())

  // From a page that is not the overview: the shell carries the links, not
  // the page. Reaching /me is what makes signing out reachable at all.
  const html = await (await fetch(`${BASE_URL}/en/learn/visual-hierarchy`, { headers: { cookie } })).text()

  expect(html).toContain('href="/en/learn"')
  expect(html).toContain('href="/en/me"')
})

test('a signed-in Learner can sign out from wherever they are, and only by asking for it', async () => {
  const cookie = await sessionCookieFor(freshLearner())

  // A page that is not My page: the shell carries the control now, so
  // leaving no longer means finding your own record first.
  const html = await (await fetch(`${BASE_URL}/en/learn/visual-hierarchy`, { headers: { cookie } })).text()
  // Scripts dropped before matching: the streamed RSC payload repeats markup
  // inside <script>, so a raw slice can pass on a shell that rendered nothing.
  const shell = html
    .slice(0, html.indexOf('<main'))
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')

  expect(shell).toContain('action="/api/auth/signout?lang=en"')
  // Never a link. The browser follows links on its own, so an image tag on any
  // page could end the session without the Learner touching anything.
  expect(shell).not.toContain('href="/api/auth/signout')
})

test('no route that ends a session answers GET', async () => {
  const cookie = await sessionCookieFor(freshLearner())
  const token = cookie.split('=')[1]

  const response = await fetch(`${BASE_URL}/api/auth/signout?lang=en`, {
    headers: { cookie },
    redirect: 'manual',
  })

  // Refused, and — the part that matters — the session outlives the attempt.
  expect(response.status).toBeGreaterThanOrEqual(400)
  const rows = await testDb.select().from(schema.sessions).where(eq(schema.sessions.token, token))
  expect(rows).toHaveLength(1)
})

/** The name a browser tab, a bookmark and a history entry carry. */
function titleOf(html: string): string {
  return visibleText(html.match(/<title[^>]*>([\s\S]*?)<\/title>/)?.[1] ?? '')
}

test('every surface names itself in the tab, so open tabs are told apart without clicking', async () => {
  const email = freshLearner()
  await allow(email)
  const cookie = await sessionCookieFor(email)
  const slug = config.stages[0].competencies[0]

  const paths = [
    '/ko/learn',
    `/ko/learn/${slug}`,
    `/ko/learn/${slug}/quiz`,
    `/ko/learn/${slug}/notes`,
    '/ko/notes',
    '/ko/me',
    '/ko/glossary',
    '/ko/glossary/contrast',
    '/ko/psychology',
  ]

  const titles: string[] = []
  for (const path of paths) {
    const response = await fetch(`${BASE_URL}${path}`, { headers: { cookie } })
    expect(response.status, path).toBe(200)
    const title = titleOf(await response.text())
    // The platform stays in the name, and the screen comes first: a tab strip
    // shows the front of a title, and every one of these surfaces once read
    // "ux-study" and nothing else. A Learner with the board, a quiz and their
    // notes open had three identical tabs and had to click to tell them apart.
    expect(title, path).toMatch(/ · ux-study$/)
    expect(title.replace(/ · ux-study$/, ''), path).not.toBe('')
    titles.push(title)
  }

  expect(new Set(titles).size, titles.join(' | ')).toBe(paths.length)
})

/**
 * The copy checks in competencies.test.ts read `ko:` records, which is where
 * Korean copy is written but not the only place Korean screen text comes from.
 * A separator typed between two JSX expressions, or a page title assembled in
 * `generateMetadata`, is in no record at all, and ERR-239 is two of those that
 * shipped past every check. This reads what a Korean reader is actually
 * served, across every surface a submitted Maintainer can open.
 */
test('every Korean surface, as rendered, is free of the marks and constructions CONTEXT.md rules out', async () => {
  const email = freshLearner()
  await allow(email, true)
  const report = await submittedReport(email, [practicePage.defects[0].element])
  const [finding] = await testDb.select().from(schema.findings).where(eq(schema.findings.reportId, report.id))
  const cookie = await sessionCookieFor(email)
  const slug = config.stages[0].competencies[0]

  const paths = [
    '/ko/learn',
    `/ko/learn/${slug}`,
    `/ko/learn/${slug}/quiz`,
    `/ko/learn/${slug}/notes`,
    '/ko/notes',
    '/ko/me',
    '/ko/audit/1',
    '/ko/findings',
    `/ko/findings/${finding.id}`,
    '/ko/specimen',
    '/ko/maintain/learners',
    '/ko/maintain/content',
    '/ko/maintain/content/defects',
    '/ko/maintain/allowlist',
    '/ko/glossary',
    '/ko/psychology',
  ]

  // A Planted Defect is named by quoting the practice page, and that page is
  // the specimen: a fictional product's own copy, which may carry any mark
  // (ERR-229). Quotes of it are taken out before the platform's text is read.
  const quoted = content.practicePages.flatMap((page) => Object.values(elementLabels(page.html.ko)))

  const found: string[] = []
  for (const path of paths) {
    const response = await fetch(`${BASE_URL}${path}`, { headers: { cookie } })
    expect(response.status, path).toBe(200)
    const html = await response.text()
    const text = quoted.reduce((rest, label) => rest.split(label).join(' '), `${titleOf(html)} ${visibleText(html)}`)
    for (const mark of ['—', '「', '」', '『', '』']) {
      if (text.includes(mark)) found.push(`${path}: ${mark}`)
    }
    for (const [pattern, name] of TRANSLATIONESE) {
      if (pattern.test(text)) found.push(`${path}: ${name}`)
    }
  }
  expect(found).toEqual([])
})

test('the Self-Audit Report has no navigation slot of its own', async () => {
  const cookie = await sessionCookieFor(freshLearner())

  const html = await (await fetch(`${BASE_URL}/en/learn`, { headers: { cookie } })).text()

  // Reachable from the bottom of the overview as its capstone (#20), and
  // from each Stage's group in UX 실무's sidebar (ADR-0015) — but nowhere in
  // the site header, on any page.
  const header = html.match(/<header id="site-header"[\s\S]*?<\/header>/)?.[0]
  expect(header).toBeDefined()
  expect(header).not.toContain('href="/en/audit')
  expect(html.match(/<aside[\s\S]*?<\/aside>/)?.[0]).toContain('href="/en/audit/1"')
})

test('the Findings library is offered only after the reader has submitted', async () => {
  const email = freshLearner()
  const before = await sessionCookieFor(email)
  const beforeHtml = await (await fetch(`${BASE_URL}/en/learn`, { headers: { cookie: before } })).text()
  expect(beforeHtml).not.toContain('href="/en/findings"')

  await submittedReport(email, [practicePage.defects[0].element])
  const afterHtml = await (await fetch(`${BASE_URL}/en/learn`, { headers: { cookie: before } })).text()
  expect(afterHtml).toContain('href="/en/findings"')
})

/** The header's destinations, in order: the hrefs inside the shell's first `<nav>`. */
function siteNavOf(html: string): string[] {
  const shell = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
  const nav = shell.slice(shell.indexOf('<nav'), shell.indexOf('</nav>'))
  return [...nav.matchAll(/href="([^"]+)"/g)].map((match) => match[1])
}

/** The account menu's destinations, in order: the hrefs in the shell before the site nav. */
function accountMenuOf(html: string): string[] {
  const shell = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
  const menu = shell.slice(shell.indexOf('aria-expanded'), shell.indexOf('<nav'))
  return [...menu.matchAll(/href="([^"]+)"/g)].map((match) => match[1])
}

test('the header carries the same three links for everyone, with their words on screen (ADR-0014)', async () => {
  const email = freshLearner()
  await allow(email, true)
  const learnerCookie = await sessionCookieFor(freshLearner())
  const maintainerCookie = await sessionCookieFor(email)

  const learner = await (await fetch(`${BASE_URL}/en/learn`, { headers: { cookie: learnerCookie } })).text()
  expect(siteNavOf(learner)).toEqual(['/en/learn', '/en/psychology', '/en/glossary'])

  const maintainer = await (await fetch(`${BASE_URL}/ko/glossary`, { headers: { cookie: maintainerCookie } })).text()
  expect(siteNavOf(maintainer)).toEqual(['/ko/learn', '/ko/psychology', '/ko/glossary'])
  const shell = maintainer.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
  const nav = shell.slice(shell.indexOf('<nav'), shell.indexOf('</nav>'))
  expect(visibleText(nav)).toBe('UX 실무 UX 심리학 용어표')
  // The current page says so in markup as well as colour: one link, and it is
  // this page's. Attribute order is React's to choose, so the tag is found first.
  const current = nav.match(/<a\b[^>]*aria-current="page"[^>]*>/g) ?? []
  expect(current).toHaveLength(1)
  expect(current[0]).toContain('href="/ko/glossary"')
})

test("the account menu holds what the rail held beyond the three links, by the rail's rules", async () => {
  const email = freshLearner()
  await allow(email, true)
  const learner = freshLearner()
  const learnerCookie = await sessionCookieFor(learner)
  const maintainerCookie = await sessionCookieFor(email)

  // A new Learner: My page only. Findings is not there until a report is submitted.
  const fresh = await (await fetch(`${BASE_URL}/en/learn`, { headers: { cookie: learnerCookie } })).text()
  expect(accountMenuOf(fresh)).toEqual(['/en/me'])

  await submittedReport(learner, [practicePage.defects[0].element])
  const unlocked = await (await fetch(`${BASE_URL}/en/learn`, { headers: { cookie: learnerCookie } })).text()
  expect(accountMenuOf(unlocked)).toEqual(['/en/me', '/en/findings'])

  // A submitted Maintainer: Maintain as well, then signing out, a form.
  await submittedReport(email, [practicePage.defects[0].element])
  const maintainer = await (await fetch(`${BASE_URL}/ko/learn`, { headers: { cookie: maintainerCookie } })).text()
  expect(accountMenuOf(maintainer)).toEqual(['/ko/me', '/ko/findings', '/ko/maintain'])
  const shell = maintainer.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
  const menu = shell.slice(shell.indexOf('aria-expanded'), shell.indexOf('<nav'))
  expect(visibleText(menu)).toContain('마이페이지 발견 운영 로그아웃')
  expect(menu).toContain('action="/api/auth/signout?lang=ko"')
})

test('the maintainer surfaces are offered to a Maintainer and to nobody else', async () => {
  const learnerCookie = await sessionCookieFor(freshLearner())
  const learnerHtml = await (await fetch(`${BASE_URL}/en/learn`, { headers: { cookie: learnerCookie } })).text()

  expect(learnerHtml).not.toContain('href="/en/maintain')
  // The section root is as invisible to a Learner as its pages.
  expect((await fetch(`${BASE_URL}/en/maintain`, { headers: { cookie: learnerCookie }, redirect: 'manual' })).status).toBe(404)

  const maintainer = freshLearner()
  await allow(maintainer, true)
  const maintainerCookie = await sessionCookieFor(maintainer)

  // The account menu's Maintain item opens on the first of the three pages.
  const root = await fetch(`${BASE_URL}/en/maintain`, { headers: { cookie: maintainerCookie }, redirect: 'manual' })
  expect(root.status).toBeGreaterThanOrEqual(300)
  expect(root.status).toBeLessThan(400)
  expect(root.headers.get('location')).toMatch(/\/en\/maintain\/learners$/)

  // Every maintain page carries the switch to all three, the open one marked
  // with aria-current and the other two plain links. Old addresses still work.
  for (const path of ['/en/maintain/learners', '/en/maintain/content', '/en/maintain/allowlist']) {
    const html = await (await fetch(`${BASE_URL}${path}`, { headers: { cookie: maintainerCookie } })).text()
    const page = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    const switcher = page.slice(page.indexOf('<nav aria-label="Maintain"'))
    const segments = switcher.slice(0, switcher.indexOf('</nav>'))
    for (const other of ['/en/maintain/learners', '/en/maintain/content', '/en/maintain/allowlist']) {
      expect(segments, path).toContain(`href="${other}"`)
    }
    // One segment is current, and it is this page's. Attribute order is
    // React's to choose, so the tag is found first and read second.
    const current = segments.match(/<a\b[^>]*aria-current="page"[^>]*>/g) ?? []
    expect(current, path).toHaveLength(1)
    expect(current[0], path).toContain(`href="${path}"`)
    expect(segments, path).not.toContain('role="tab"')
  }
})

// ------------------------------------------------------- #26 / #54 My page

/** One finished attempt against `readability`, scoring `score` of the draw. */
async function finishedAttempt(email: string, score: number, submittedAt = new Date()) {
  await testDb.insert(schema.attempts).values({
    email,
    competency: 'readability',
    language: 'en',
    drawn: items['readability'].map((item) => item.slug).slice(0, config.drawSize),
    selections: [],
    score,
    passed: score >= config.passThreshold,
    submittedAt,
  })
}

test('my page states the account and names each finished attempt', async () => {
  const email = freshLearner()
  await testDb.insert(schema.users).values({ email, language: 'ko' })
  await finishedAttempt(email, 2)
  const cookie = await sessionCookieFor(email)

  const text = visibleText(await (await fetch(`${BASE_URL}/en/me`, { headers: { cookie } })).text())

  // The account. Since the phone top bar became the avatar alone (#53), this
  // page is the only place the address and the role are written.
  expect(text).toContain(email)
  expect(text).toContain('Learner')
  // The saved preference from the users row, not this device's path.
  expect(text).toContain('Korean')
  // The attempt itself: Learn counts these, this one names it.
  expect(text).toContain(`2 / ${config.drawSize}`)
  expect(text).toContain(new Date().toISOString().slice(0, 10))
})

test('my page does not restate the progress the Learn overview already carries', async () => {
  const email = freshLearner()
  await finishedAttempt(email, 2)
  const cookie = await sessionCookieFor(email)

  const text = visibleText(await (await fetch(`${BASE_URL}/en/me`, { headers: { cookie } })).text())

  // The sharp edge of the duplication was the roll-call: the old page listed
  // every Stage 1 Competency with a status, whether or not this Learner had
  // touched it. Now a Competency appears only because there is an attempt to
  // name — so the three untouched ones are absent, and asserting that is what
  // stops the roll-call drifting back (#54).
  const attempted = competencies.find((competency) => competency.slug === 'readability')!
  expect(text).toContain(attempted.name.en)
  for (const competency of competencies.filter((c) => c.slug !== 'readability')) {
    expect(text).not.toContain(competency.name.en)
  }

  // The count and the Stage total are Learn's sentence to say, not this one's.
  expect(text).not.toContain('1 attempt')
  expect(text).not.toContain('Stage 1 progress')
  // 'Not started' is deliberately not asserted against: it is the Self-Audit
  // Report's own state here, which this page does carry.
  expect(text).not.toContain('In progress')
})

test('my page never totals a Learner across Competencies', async () => {
  const email = freshLearner()
  await finishedAttempt(email, 4, new Date('2026-07-02'))
  await finishedAttempt(email, 3, new Date('2026-07-01'))
  const cookie = await sessionCookieFor(email)

  const text = visibleText(await (await fetch(`${BASE_URL}/en/me`, { headers: { cookie } })).text())

  // Both attempts are named, newest first.
  expect(text).toContain(`4 / ${config.drawSize}`)
  expect(text).toContain(`3 / ${config.drawSize}`)
  expect(text.indexOf('2026-07-02')).toBeLessThan(text.indexOf('2026-07-01'))
  // And their sum is nowhere: PRODUCT.md forbids a cumulative per-person
  // score, and a page about one person is where one would otherwise appear.
  expect(text).not.toContain(`7 / ${config.drawSize * 2}`)
})

test('my page never says which items an attempt missed', async () => {
  const email = freshLearner()
  const drawn = items['readability'].map((item) => item.slug).slice(0, config.drawSize)
  await testDb.insert(schema.attempts).values({
    email,
    competency: 'readability',
    language: 'en',
    drawn,
    selections: drawn.map((item, index) => ({ item, choice: 0, correct: index < 2 })),
    score: 2,
    passed: false,
    submittedAt: new Date(),
  })
  const cookie = await sessionCookieFor(email)

  const html = await (await fetch(`${BASE_URL}/en/me`, { headers: { cookie } })).text()

  // A retry draws from the same pool, so naming the missed items would hand
  // over the key #22 keeps on the server. Raw HTML, not visible text: a slug
  // reaching the payload at all is the leak, whether or not it is painted.
  for (const slug of drawn) {
    expect(html).not.toContain(slug)
  }
})

test('nothing on /me compares the Learner against a colleague', async () => {
  const other = freshLearner()
  await submittedReport(other, practicePage.defects.map((defect) => defect.element).slice(0, 3))
  const cookie = await sessionCookieFor(freshLearner())

  const text = visibleText(await (await fetch(`${BASE_URL}/en/me`, { headers: { cookie } })).text())

  expect(text).not.toContain(other)
})

// ------------------------------------------------- #13 allowlist interface

test('the allowlist interface is Maintainer-only: a Learner gets the same 404 as a missing page', async () => {
  const learnerCookie = await sessionCookieFor(freshLearner())

  const response = await fetch(`${BASE_URL}/en/maintain/allowlist`, { headers: { cookie: learnerCookie } })

  expect(response.status).toBe(404)
})

test('a Maintainer sees the entries, with who added each and when', async () => {
  const maintainer = freshLearner()
  await allow(maintainer, true)
  const cookie = await sessionCookieFor(maintainer)

  const text = visibleText(
    await (await fetch(`${BASE_URL}/en/maintain/allowlist`, { headers: { cookie } })).text(),
  )

  expect(text).toContain('@aisahub.com')
  expect(text).toContain('chloe@aisahub.com')
  expect(text).toContain('added by')
})

test('removing an entry locks its person out on their very next request', async () => {
  const email = freshLearner()
  await allow(email)
  const cookie = await sessionCookieFor(email)

  const before = await fetch(`${BASE_URL}/en/learn`, { headers: { cookie }, redirect: 'manual' })
  expect(before.status).toBe(200)

  await testDb.delete(schema.allowlist).where(eq(schema.allowlist.pattern, email))
  // But the wildcard would still admit an @aisahub.com address — so the
  // lock-out is proven with the session invalidated by allowlist absence…
  const after = await fetch(`${BASE_URL}/en/learn`, { headers: { cookie }, redirect: 'manual' })
  // …which for a wildcard-covered address still passes. The real boundary:
  expect(after.status).toBe(200)

  const personal = freshPersonal()
  await allow(personal)
  const personalCookie = await sessionCookieFor(personal)
  expect((await fetch(`${BASE_URL}/en/learn`, { headers: { cookie: personalCookie }, redirect: 'manual' })).status).toBe(200)

  await testDb.delete(schema.allowlist).where(eq(schema.allowlist.pattern, personal))
  const lockedOut = await fetch(`${BASE_URL}/en/learn`, {
    headers: { cookie: personalCookie },
    redirect: 'manual',
  })
  expect(lockedOut.status).toBeGreaterThanOrEqual(300)
  expect(lockedOut.headers.get('location')).toContain('/en/signin')
})

/**
 * Submits the allowlist page's own Remove form the way a browser with no
 * JavaScript does — the fields Next.js renders for progressive enhancement,
 * carried back verbatim — but aimed at whichever row the caller names.
 *
 * Written out rather than clicked because the rendering is not the boundary:
 * the guard has to hold for a request that never came from a screen where the
 * control was on offer.
 */
async function postRemove(cookie: string, id: number) {
  const html = await (await fetch(`${BASE_URL}/en/maintain/allowlist`, { headers: { cookie } })).text()
  const form = [...html.matchAll(/<form[^>]*>([\s\S]*?)<\/form>/g)]
    .map((match) => match[1])
    .find((body) => body.includes('name="id"'))
  if (!form) throw new Error('the allowlist page offered no Remove form to replay')

  const body = new FormData()
  for (const [tag, name] of form.matchAll(/<input[^>]*name="(\$ACTION[^"]*)"[^>]*>/g)) {
    // The action reference is carried by a field that has no value at all, so
    // an absent `value` is a field to send empty rather than a field to skip.
    const value = tag.match(/value="([^"]*)"/)?.[1] ?? ''
    body.set(name, value.replaceAll('&quot;', '"').replaceAll('&amp;', '&'))
  }
  body.set('id', String(id))

  return fetch(`${BASE_URL}/en/maintain/allowlist`, { method: 'POST', headers: { cookie }, body })
}

const rowsFor = (pattern: string) =>
  testDb.select().from(schema.allowlist).where(eq(schema.allowlist.pattern, pattern))

/**
 * The trapdoor that shut on production on 2026-08-05: Chloe deleted her own
 * seeded row while adding two colleagues, and because capability is resolved
 * from the allowlist on every request, her next one arrived as a Learner — for
 * whom this page is a 404. There was no way back through the interface, and
 * the row came back by hand-written SQL against the production branch.
 */
test('the entry that admits the acting Maintainer cannot be removed, however the request is made', async () => {
  const maintainer = freshLearner()
  await allow(maintainer, true)
  const cookie = await sessionCookieFor(maintainer)
  const [own] = await rowsFor(maintainer)

  // A decoy first. Without it a request that never reached the action at all
  // would look exactly like a refusal, and this test would pass on a typo.
  const decoy = freshLearner()
  await allow(decoy)
  const [decoyRow] = await rowsFor(decoy)
  await postRemove(cookie, decoyRow.id)
  expect(await rowsFor(decoy)).toHaveLength(0)

  await postRemove(cookie, own.id)
  expect(await rowsFor(maintainer)).toHaveLength(1)

  // The point of the row surviving: the page is still theirs on the next
  // request. The wildcard would still admit this address as a Learner, so a
  // 200 here is the Maintainer flag surviving and not merely the sign-in.
  expect((await fetch(`${BASE_URL}/en/maintain/allowlist`, { headers: { cookie } })).status).toBe(200)
})

test('the Remove control is not offered on the row that would refuse it, and the row says why', async () => {
  const maintainer = freshLearner()
  await allow(maintainer, true)
  const cookie = await sessionCookieFor(maintainer)

  const html = await (await fetch(`${BASE_URL}/en/maintain/allowlist`, { headers: { cookie } })).text()

  // A control that looks live and then refuses is the Perceived clickability
  // defect this platform's fourth Competency teaches, so the absence is the
  // fix and the words in its place are the other half of it.
  expect(html).not.toContain(`aria-label="Remove ${maintainer}"`)
  expect(visibleText(html)).toContain('Admits you — removing it would lock you out')
  // Every other row is still removable — offboarding is what the page is for.
  expect(html).toContain('aria-label="Remove @aisahub.com"')

  const ko = await (await fetch(`${BASE_URL}/ko/maintain/allowlist`, { headers: { cookie } })).text()
  expect(visibleText(ko)).toContain('지금 로그인한 계정을 허용하는 항목이라 삭제할 수 없습니다.')
})

test('the guard keys on the entry that admits, not on the address it spells', async () => {
  // A domain of its own, so the seeded @aisahub.com wildcard — which the rest
  // of the suite and every future run depend on — is never the row under test.
  const domain = `@wildcard-${randomBytes(4).toString('hex')}.example`
  await testDb.insert(schema.allowlist).values({ pattern: domain, isMaintainer: true })

  // Held up by the wildcard alone: deleting it demotes them, though it does
  // not spell their address anywhere.
  const heldByWildcard = `held${domain}`
  const wildcardCookie = await sessionCookieFor(heldByWildcard)
  const wildcardHtml = await (
    await fetch(`${BASE_URL}/en/maintain/allowlist`, { headers: { cookie: wildcardCookie } })
  ).text()
  expect(wildcardHtml).not.toContain(`aria-label="Remove ${domain}"`)
  expect(visibleText(wildcardHtml)).toContain('Admits you')

  // The same wildcard, read by a Maintainer who has a row of their own: an
  // ordinary entry, because the specific row is what admits them. A plain
  // string match on the address would have got this direction wrong too —
  // offering to delete the row that does hold someone up, and refusing to
  // delete a wildcard that holds up nobody present.
  const heldByOwnRow = `own${domain}`
  await allow(heldByOwnRow, true)
  const ownCookie = await sessionCookieFor(heldByOwnRow)
  const ownHtml = await (
    await fetch(`${BASE_URL}/en/maintain/allowlist`, { headers: { cookie: ownCookie } })
  ).text()
  expect(ownHtml).toContain(`aria-label="Remove ${domain}"`)
  expect(ownHtml).not.toContain(`aria-label="Remove ${heldByOwnRow}"`)

  const [wildcardRow] = await rowsFor(domain)
  await postRemove(wildcardCookie, wildcardRow.id)
  expect(await rowsFor(domain)).toHaveLength(1)
  await postRemove(ownCookie, wildcardRow.id)
  expect(await rowsFor(domain)).toHaveLength(0)
})

// --------------------------------------------------- #25 findings library

test('a Learner who has not submitted cannot read Findings through any route', async () => {
  const author = freshLearner()
  const report = await submittedReport(author, [practicePage.defects[0].element])
  const [finding] = await testDb.select().from(schema.findings).where(eq(schema.findings.reportId, report.id))

  const cookie = await sessionCookieFor(freshLearner())
  for (const path of ['/en/findings', `/en/findings/${finding.id}`]) {
    const response = await fetch(`${BASE_URL}${path}`, { headers: { cookie }, redirect: 'manual' })

    expect(response.status).toBeGreaterThanOrEqual(300)
    // The entry route, not a Stage: it names whichever Stage the reader is on.
    expect(response.headers.get('location')).toContain('/en/audit')
  }
})

test('after submitting, the board lists Findings by agreement with authors named — and no per-person total', async () => {
  const author = freshLearner()
  const report = await submittedReport(author, [practicePage.defects[0].element, practicePage.defects[1].element])
  const [first] = await testDb.select().from(schema.findings).where(eq(schema.findings.reportId, report.id))
  const admirer = freshLearner()
  await submittedReport(admirer, [practicePage.defects[2].element])
  await testDb.insert(schema.agreements).values({ findingId: first.id, email: admirer })

  const cookie = await sessionCookieFor(admirer)
  const text = visibleText(await (await fetch(`${BASE_URL}/en/findings`, { headers: { cookie } })).text())

  // The visible name is the address's local part; the board keeps the full
  // address out of the running text (it is a title attribute there).
  expect(text).toContain(author.split('@')[0])
  expect(text).not.toContain(author)
  expect(text).toContain('1 agreement')
  // No response anywhere returns a per-Learner agreement total.
  expect(text).not.toMatch(/agreements?\s+(earned|received|total)/i)
})

test('a Learner cannot agree with their own Finding — the page offers no control', async () => {
  const author = freshLearner()
  const report = await submittedReport(author, [practicePage.defects[0].element])
  const [finding] = await testDb.select().from(schema.findings).where(eq(schema.findings.reportId, report.id))
  const cookie = await sessionCookieFor(author)

  const text = visibleText(
    await (await fetch(`${BASE_URL}/en/findings/${finding.id}`, { headers: { cookie } })).text(),
  )

  expect(text).toContain('Your own Finding')
  expect(text).not.toContain('I agree with this Finding')
})

// ------------------------------------------------ #27 / #28 dashboards

test('both dashboard halves are Maintainer-only', async () => {
  const learnerCookie = await sessionCookieFor(freshLearner())

  // The content half is two panels, and a gate on the first is not a gate on
  // the second: each panel is its own address and answers a request of its own.
  for (const path of ['/en/maintain/learners', '/en/maintain/content', '/en/maintain/content/defects']) {
    const response = await fetch(`${BASE_URL}${path}`, { headers: { cookie: learnerCookie } })

    expect(response.status).toBe(404)
  }
})

test('the people half shows position, inactivity and attempts across everyone', async () => {
  const learner = freshLearner()
  await testDb.insert(schema.users).values({ email: learner, language: 'en' })
  await testDb.insert(schema.attempts).values({
    email: learner,
    competency: 'consistency',
    language: 'en',
    drawn: items['consistency'].map((item) => item.slug).slice(0, config.drawSize),
    selections: [],
    score: 4,
    passed: true,
    submittedAt: new Date(),
  })

  const maintainer = freshLearner()
  await allow(maintainer, true)
  const cookie = await sessionCookieFor(maintainer)

  const text = visibleText(
    await (await fetch(`${BASE_URL}/en/maintain/learners`, { headers: { cookie } })).text(),
  )

  expect(text).toContain(learner)
  expect(text).toContain('1 of 4 quizzes passed')
  expect(text).toContain('last activity: today')
})

test('the people half says nobody has arrived yet rather than showing an empty list', async () => {
  // The state a freshly deployed branch is in before the first sign-in, and
  // the one every test run is left in. Emptying the table is safe here only
  // because no other test file writes users and tests within a file run in
  // order — the tests above have already made their assertions.
  await testDb.delete(schema.users)

  const maintainer = freshLearner()
  await allow(maintainer, true)
  const cookie = await sessionCookieFor(maintainer)

  const text = visibleText(
    await (await fetch(`${BASE_URL}/en/maintain/learners`, { headers: { cookie } })).text(),
  )

  expect(text).toContain('No one has signed in yet')
  // Every row carries its position, so the phrase's absence is an empty list
  // — asserted without counting anything the rest of the suite also writes.
  expect(text).not.toContain('quizzes passed')

  const ko = visibleText(
    await (await fetch(`${BASE_URL}/ko/maintain/learners`, { headers: { cookie } })).text(),
  )
  expect(ko).toContain('아직 아무도 로그인하지 않았습니다')
})

test('the content half shows per-item rates beside draw counts, and the location comparison', async () => {
  const korean = freshLearner()
  const indonesian = freshPersonal()
  const slugsDrawn = items['visual-hierarchy'].map((item) => item.slug).slice(0, config.drawSize)
  await testDb.insert(schema.attempts).values({
    email: korean,
    competency: 'visual-hierarchy',
    language: 'ko',
    drawn: slugsDrawn,
    selections: slugsDrawn.map((slug, index) => ({ item: slug, choice: 0, correct: index > 0 })),
    score: 4,
    passed: true,
    submittedAt: new Date(),
  })
  await submittedReport(korean, [practicePage.defects[0].element])
  await submittedReport(indonesian, [practicePage.defects[1].element])

  const maintainer = freshLearner()
  await allow(maintainer, true)
  const cookie = await sessionCookieFor(maintainer)

  // Two panels behind one heading since 2026-09-14: the Quiz Item pools, and
  // the Planted Defects. Both are fetched, because both are this page. The
  // markup is kept as well as its text, because what the switch links to is an
  // attribute and `visibleText` throws attributes away.
  const itemsMarkup = await (await fetch(`${BASE_URL}/en/maintain/content`, { headers: { cookie } })).text()
  const text = visibleText(itemsMarkup)
  const defectsPanel = visibleText(
    await (await fetch(`${BASE_URL}/en/maintain/content/defects`, { headers: { cookie } })).text(),
  )

  // Grouped by Stage, every Stage the curriculum declares. A page that simply
  // omits a Stage reads exactly like a Stage that is finished, and this view
  // exists to be read.
  //
  // This asserted `No pool authored yet` until the last of the twelve pools
  // landed (#76). The gap it proved is still rendered — `notAuthored` in the
  // page's COPY — but real content no longer has an instance of it, so the
  // assertion could only ever fail from here on. It is dropped rather than
  // weakened, and the empty state is now unexercised: covering it needs a
  // fixture with a declared-but-unauthored Competency, which is a change to
  // how this suite loads content and does not belong in an authoring ticket.
  expect(text).toContain('Stage 1')
  expect(text).toContain('Stage 2')
  expect(text).toContain('Stage 3')

  // A rate never appears without its draw count.
  expect(text).toMatch(/correct of \d+ drawn/)
  expect(text).toContain(slugsDrawn[0])
  // A pool nobody has been served is one line naming the count, not one row
  // per item saying the same five words. The items are still on the page —
  // folded, not dropped — which the next assertion holds.
  expect(text).toMatch(/\d+ items? never drawn/)
  expect(text).toContain(items['visual-hierarchy'].at(-1)!.slug)

  // The other panel is a real address, not a query string, so that the
  // language switcher — which builds its counterpart from the pathname alone —
  // lands a Maintainer on the panel they were reading.
  expect(itemsMarkup).toContain('href="/en/maintain/content/defects"')
  // Three columns over one list of defects, all of them counting what was
  // found: everyone, then the two cohorts the first is made of.
  expect(defectsPanel).toContain('All')
  expect(defectsPanel).toContain('Korea')
  expect(defectsPanel).toContain('Indonesia')
  // How many each column divides by is said once at its head rather than
  // inside every cell. Asserted with `\d+` because the rest of this suite
  // writes reports to the same database.
  expect(defectsPanel).toMatch(/\d+ submitted/)
  expect(defectsPanel).toMatch(/\d+ found/)
  // One direction, not two. `missed` was the other card's word, and the two
  // cards became one on 2026-09-14 precisely so a reader holds one polarity.
  expect(defectsPanel).not.toContain('missed by')

  // A defect is named by the words its element shows on the page, not only by
  // the identifier the record is keyed by — a Maintainer reading a column of
  // slugs cannot tell which thing on the subject each one is. Read through
  // `elementLabels` rather than typed here, so the assertion quotes the served
  // document exactly as the page does and cannot drift from it.
  const named = elementLabels(practicePage.html.en)[practicePage.defects[0].element]
  expect(named).not.toBe(practicePage.defects[0].element)
  expect(defectsPanel).toContain(named)
})

// ------------------------------------------------- a report belongs to a Stage

test('a Learner holds one report per Stage, and a second for the same Stage is refused', async () => {
  const email = freshLearner()

  // Two Stages, one Learner: the shape Stage 2 needs and the old unique
  // constraint on the address alone made impossible (#61).
  await testDb.insert(schema.reports).values({ email, stage: 1, submittedAt: new Date() })
  await testDb.insert(schema.reports).values({ email, stage: 2 })

  const held = await testDb.select().from(schema.reports).where(eq(schema.reports.email, email))
  expect(held.map((report) => report.stage).sort()).toEqual([1, 2])

  // Finality survives the split: submission is still once per Stage.
  await expect(testDb.insert(schema.reports).values({ email, stage: 1 })).rejects.toThrow()
})

test("the Findings library shows the Stages a reader has submitted, and withholds the ones they have not", async () => {
  const author = freshLearner()
  const stage1 = await submittedReport(author, [practicePage.defects[0].element])
  // A Stage 2 report by the same author. Its subject is unauthored, so the
  // element is arranged directly — what is under test is the gate, not the
  // page. This is exactly the record a Learner mid-way through Stage 2 must
  // not be able to read.
  const [stage2] = await testDb
    .insert(schema.reports)
    .values({ email: author, stage: 2, submittedAt: new Date() })
    .returning()
  const [laterFinding] = await testDb
    .insert(schema.findings)
    .values({
      reportId: stage2.id,
      element: 'a-stage-2-element',
      principle: 'contrast',
      description: 'Only a reader who has submitted Stage 2 may read this.',
      fix: 'Not yet.',
    })
    .returning()

  const [ownFinding] = await testDb.select().from(schema.findings).where(eq(schema.findings.reportId, stage1.id))

  // A reader who has submitted Stage 1 and not Stage 2.
  const reader = freshLearner()
  await submittedReport(reader, [practicePage.defects[1].element])
  const cookie = await sessionCookieFor(reader)

  const library = visibleText(await (await fetch(`${BASE_URL}/en/findings`, { headers: { cookie } })).text())
  expect(library).toContain(ownFinding.description)
  expect(library).not.toContain(laterFinding.description)

  // And not by its own address either — the shelf is a rendering, the gate is
  // the thing being tested.
  const direct = await fetch(`${BASE_URL}/en/findings/${laterFinding.id}`, { headers: { cookie }, redirect: 'manual' })
  expect(direct.status).toBeGreaterThanOrEqual(300)
  expect(direct.headers.get('location')).toContain('/en/audit')

  // The Stage they did submit is readable by the same route.
  const allowed = await fetch(`${BASE_URL}/en/findings/${ownFinding.id}`, { headers: { cookie } })
  expect(allowed.status).toBe(200)
})

test('the audit entry names the Stage the Learner is on', async () => {
  const email = freshLearner()
  const cookie = await sessionCookieFor(email)

  // Nothing submitted: the first Stage, which is where the work is.
  const first = await fetch(`${BASE_URL}/en/audit`, { headers: { cookie }, redirect: 'manual' })
  expect(first.headers.get('location')).toContain('/en/audit/1')

  // Stage 1 submitted: no longer bounced to a Stage they have closed.
  await testDb.insert(schema.reports).values({ email, stage: 1, submittedAt: new Date() })
  const next = await fetch(`${BASE_URL}/en/audit`, { headers: { cookie }, redirect: 'manual' })
  expect(next.headers.get('location')).toContain('/en/audit/2')
})

/**
 * This replaces an HTTP test that fetched `/en/audit/3` and asserted the "no
 * page to audit yet" copy, using Stage 3 because Stage 3 was the unauthored
 * one. Stage 3 gained its subject in #77 and config.md declares three Stages,
 * so that state now has no HTTP surface: the assertion could only have been
 * kept green by weakening it, which is the shape of a test that has stopped
 * containing its hazard.
 *
 * The behaviour it guarded is not gone and was not deleted. `page.tsx` still
 * answers a missing subject in words before it checks the Gate Quizzes (#61),
 * the Maintainer's content page still lists the Stages nobody has authored,
 * and content.test.ts now pins the `null` both of them branch on — at the one
 * layer where a declared-but-unauthored Stage can still be constructed.
 *
 * What is left for this file is the fact that killed the old test, which
 * nothing else watches: every declared Stage has a subject. Declare a fourth
 * Stage, or add a Stage with no `practice-page/stage-N/`, and this goes red
 * the same day — and the HTTP assertion above is the one to bring back, aimed
 * at that Stage.
 */
test('every declared Stage has an authored subject, so no Learner meets the empty audit surface', async () => {
  const cookie = await sessionCookieFor(freshLearner())

  for (const { stage } of config.stages) {
    expect(practicePageOf(content, stage)).not.toBeNull()

    // The server's own copy of the content agrees, and each Stage answers with
    // the state a Learner who has passed nothing is owed — the locked message,
    // which is a different sentence from the empty one and is what proves the
    // surface got a subject rather than nothing.
    const response = await fetch(`${BASE_URL}/en/audit/${stage}`, { headers: { cookie } })
    const text = visibleText(await response.text())

    expect(response.status).toBe(200)
    expect(text).toContain('The audit unlocks once every Gate Quiz in this Stage is passed')
    expect(text).not.toContain('This Stage has no page to audit yet')
  }
})

test('a Stage the curriculum does not declare is not an audit surface', async () => {
  const cookie = await sessionCookieFor(freshLearner())

  for (const path of ['/en/audit/9', '/en/audit/nonsense']) {
    const response = await fetch(`${BASE_URL}${path}`, { headers: { cookie } })
    expect(response.status).toBe(404)
  }
})
