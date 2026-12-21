import { randomBytes } from 'node:crypto'
import { join } from 'node:path'

import { expect, test } from 'vitest'

import { loadContent } from '../lib/content'
import { BASE_URL } from './config'
import { schema, sessionCookieFor, testDb } from './db'
import { visibleText } from './html'

/**
 * The Learn overview and the Competency page (#20). Tests within a run share
 * one branch, so every test works as its own freshly-invented Learner —
 * progress shown for one address can only have come from that address's rows,
 * which is itself the no-leak property the ticket demands. Between runs the
 * branch is swept back to the seed (#33), so nothing here inherits.
 */

function freshLearner(): string {
  return `learner-${randomBytes(6).toString('hex')}@aisahub.com`
}

const content = loadContent(join(__dirname, '..', 'content'))

const STAGE_ONE_COMPETENCIES = [
  'visual-hierarchy',
  'readability',
  'consistency',
  'perceived-clickability',
]

/**
 * Every Competency, in programme order. The overview listed Stage 1's four and
 * called the rest "In preparation"; since #79 it lists all three Stages, so the
 * counts here are read off the curriculum rather than written down — a Stage
 * gaining a fifth Competency should not need this file edited.
 */
const ALL_COMPETENCIES = content.config.stages.flatMap((stage) => stage.competencies)
const STAGE_COUNT = content.config.stages.length

async function passQuiz(email: string, competency: string) {
  await testDb.insert(schema.attempts).values({
    email,
    competency,
    language: 'en',
    drawn: ['a', 'b', 'c', 'd', 'e'],
    selections: [],
    score: 5,
    passed: true,
    submittedAt: new Date(),
  })
}

test('the overview is a Learner surface: unauthenticated requests are refused', async () => {
  const response = await fetch(`${BASE_URL}/en/learn`, { redirect: 'manual' })

  expect(response.headers.get('location')).toContain('/en/signin')
})

test('a fresh Learner sees every Competency unstarted and their current progress', async () => {
  const cookie = await sessionCookieFor(freshLearner())

  const text = visibleText(await (await fetch(`${BASE_URL}/en/learn`, { headers: { cookie } })).text())

  // One per Competency row, plus one per Stage card in the strip: nothing has
  // been started anywhere.
  expect(text.match(/Not started/g)).toHaveLength(ALL_COMPETENCIES.length + STAGE_COUNT)
  expect(text.match(/0 attempts/g)).toHaveLength(ALL_COMPETENCIES.length)
  // The bar counts the Stage they are standing in, which for a fresh Learner
  // is the first one.
  expect(text).toContain('Stage 1 progress')
  expect(text).toContain('0 / 5 done')
  // Every capstone is locked rather than merely absent.
  expect(text.match(/Unlocks when all four Gate Quizzes are passed/g)).toHaveLength(STAGE_COUNT)
})

test('the programme contents shows the whole route without inventing a next Competency', async () => {
  const cookie = await sessionCookieFor(freshLearner())

  // The page alone: UX 실무's sidebar ahead of it names every Stage too.
  const full = await (await fetch(`${BASE_URL}/en/learn`, { headers: { cookie } })).text()
  const html = full.slice(full.indexOf('<main'))
  const text = visibleText(html)

  expect(text).toContain('Programme contents')
  expect(text).toContain('Start with any Competency')
  expect(html).toContain('role="progressbar"')
  expect(html).toContain('aria-label="Stage 1 progress"')
  // The region is named by its own heading rather than by a duplicate
  // `aria-label`, which made a screen reader announce the name twice.
  expect(html).toContain('aria-labelledby="programme-stages"')
  expect(html).toContain('id="programme-stages"')
  expect(html).toContain('style="width:0%"')
  const stageSection = html.match(
    /<section aria-labelledby="programme-stages">[\s\S]*?<\/section>/,
  )?.[0]
  expect(stageSection).toBeDefined()
  // The strip carries no action and is not an accordion. It gained same-page
  // links on 2026-09-09 — each card goes to its own Stage in the contents —
  // and this assertion is the narrower thing it was always protecting: the
  // strip may move the Learner down this page, and may not take them off it,
  // open a panel, or offer a button.
  expect(stageSection).not.toContain('<button')
  expect(stageSection).not.toContain('aria-expanded')
  for (const [, href] of stageSection!.matchAll(/<a\b[^>]*\bhref="([^"]*)"/g)) {
    expect(href).toMatch(/^#stage-\d+$/)
  }
  expect(text).not.toContain('The Stage 1 line')
  expect(text).not.toContain('After this line')
  expect(text.indexOf('Programme stages')).toBeLessThan(text.indexOf('Stage 2'))
  expect(text.indexOf('Stage 2')).toBeLessThan(text.indexOf('Stage 3'))
  expect(text.indexOf('Stage 3')).toBeLessThan(text.indexOf('Programme contents'))
  expect(text.indexOf('Programme contents')).toBeLessThan(text.indexOf('Visual hierarchy'))
  expect(text).not.toContain('Next stop')
  expect(text).not.toContain('You are here')
})

test('each Stage card goes to that Stage in the contents, and every target exists', async () => {
  const cookie = await sessionCookieFor(freshLearner())

  const html = await (await fetch(`${BASE_URL}/en/learn`, { headers: { cookie } })).text()

  for (const stage of content.config.stages) {
    // The card, named for where it goes rather than for everything inside it:
    // a link whose accessible name is the whole card announces four facts
    // where the destination is one.
    expect(html).toContain(`aria-label="Go to Stage ${stage.stage} in the contents"`)
    // …and the heading it lands on. A fragment with no target is a link that
    // silently does nothing, which is the one failure this pair cannot see
    // separately.
    expect(html).toContain(`id="stage-${stage.stage}"`)
  }

  const fragments = [...html.matchAll(/href="(#[^"]*)"/g)].map((match) => match[1])
  expect(fragments.length).toBeGreaterThan(0)
  for (const fragment of fragments) {
    expect(html).toContain(`id="${fragment.slice(1)}"`)
  }
})

test('the progress bar offers a way to the Stage it is counting, and names no Competency', async () => {
  const email = freshLearner()
  const cookie = await sessionCookieFor(email)
  for (const slug of STAGE_ONE_COMPETENCIES) await passQuiz(email, slug)
  await testDb.insert(schema.reports).values({ email, stage: 1, submittedAt: new Date() })

  const html = await (await fetch(`${BASE_URL}/en/learn`, { headers: { cookie } })).text()
  const text = visibleText(html)

  // A Learner who has closed Stage 1 stands in Stage 2, so the bar counts
  // Stage 2 and the way beside it goes to Stage 2 — not to the Stage they
  // finished, and not to a Competency inside it. The No False Current Rule
  // lets this page name a current Stage, because Stages are a sequence; the
  // Competencies within one are peers and it may name no next among them.
  expect(text).toContain('Stage 2 progress')
  expect(text).toContain('Go to the current stage')
  // The page's own header, not the site header the shell puts first (ADR-0014).
  const header = html.slice(html.indexOf('<main')).match(/<header[\s\S]*?<\/header>/)?.[0]
  expect(header).toContain('href="#stage-2"')
  for (const slug of ALL_COMPETENCIES) {
    expect(header).not.toContain(`/learn/${slug}`)
  }
})

test('every Stage 1 Competency exposes its own Gate Quiz', async () => {
  const cookie = await sessionCookieFor(freshLearner())

  const html = await (await fetch(`${BASE_URL}/en/learn`, { headers: { cookie } })).text()
  const text = visibleText(html)

  for (const slug of ALL_COMPETENCIES) {
    expect(html).toContain(`href="/en/learn/${slug}/quiz"`)
  }
  expect(text.match(/Open the Gate Quiz/g)).toHaveLength(ALL_COMPETENCIES.length)
})

test('the programme is one task panel per Competency, in Stage order', async () => {
  const cookie = await sessionCookieFor(freshLearner())

  const html = await (await fetch(`${BASE_URL}/en/learn`, { headers: { cookie } })).text()

  const panels = [...html.matchAll(/<article data-competency="([^"]+)"[\s\S]*?<\/article>/g)]
  expect(panels.map((panel) => panel[1])).toEqual(ALL_COMPETENCIES)
  for (const [panel, slug] of panels.map((match) => [match[0], match[1]])) {
    expect(panel).toContain(`href="/en/learn/${slug}"`)
    expect(panel).toContain(`href="/en/learn/${slug}/quiz"`)
    expect(panel).not.toMatch(/<a\b[^>]*>[^<]*<a/)
  }
})

/**
 * Two requests and no more. The other half of this — that the Competency page
 * still carries the whole objective — is asserted where that page is already
 * being fetched, in "every declared Competency has a page in both languages"
 * below. Fetching all twelve of them a second time here cost 48 requests and
 * timed out at 30s in CI, on a test whose subject is one page.
 */
test('a row carries the objective\'s first sentence and not the boundary note', async () => {
  const cookie = await sessionCookieFor(freshLearner())

  for (const lang of ['en', 'ko'] as const) {
    const overview = visibleText(await (await fetch(`${BASE_URL}/${lang}/learn`, { headers: { cookie } })).text())

    for (const slug of ALL_COMPETENCIES) {
      const objective = content.competencies.find((entry) => entry.slug === slug)!.objective[lang]
      const end = objective.search(/(?<=[.。])\s/)

      // The claim itself is on the row in every case — that is what a Learner
      // chooses on, and it is never the thing that gets cut.
      const claim = end === -1 ? objective : objective.slice(0, end)
      expect(overview, `${lang}/${slug} claim`).toContain(claim)

      // What follows it draws a boundary rather than naming an action, and it
      // belongs to the page a Learner reaches after choosing. An objective
      // written as one sentence has no tail and is simply shown whole.
      if (end !== -1) {
        const tail = objective.slice(end).trim()
        expect(overview, `${lang}/${slug} tail`).not.toContain(tail)
      }
    }
  }
})

test('several in-progress Competencies do not invent one current panel', async () => {
  const email = freshLearner()
  for (const competency of STAGE_ONE_COMPETENCIES.slice(0, 2)) {
    await testDb.insert(schema.attempts).values({
      email,
      competency,
      language: 'en',
      drawn: ['a', 'b', 'c', 'd', 'e'],
      selections: [],
      score: 1,
      passed: false,
      submittedAt: new Date(),
    })
  }

  const cookie = await sessionCookieFor(email)
  const html = await (await fetch(`${BASE_URL}/en/learn`, { headers: { cookie } })).text()

  const panels = [...html.matchAll(/<article data-competency="[^"]+"[\s\S]*?<\/article>/g)]
    .map((match) => match[0])
    .join('')
  expect(panels.match(/data-quiz-status="in-progress"/g)).toHaveLength(2)
  expect(panels).not.toContain('aria-current=')
})

test('being watched is stated before any first attempt, in both languages (#30)', async () => {
  const cookie = await sessionCookieFor(freshLearner())

  const en = visibleText(await (await fetch(`${BASE_URL}/en/learn`, { headers: { cookie } })).text())
  const ko = visibleText(await (await fetch(`${BASE_URL}/ko/learn`, { headers: { cookie } })).text())

  // What a Maintainer can see, named: position, inactivity, attempt counts.
  expect(en).toContain('maintainer can see your progress')
  expect(en).toContain('how long since your last activity')
  expect(en).toContain('how many attempts')
  // The three facts, the way the English half is checked, rather than one
  // sentence quoted whole: the Korean was reworded when the 줄표 came out of
  // screen copy, and an assertion on the sentence went red for a page that
  // still said everything it had to.
  expect(ko).toContain('어느 단계까지 수료했는지')
  expect(ko).toContain('마지막 활동 후 얼마나 지났는지')
  expect(ko).toContain('몇 번 시도했는지')
})

test('both languages present the same Competency set', async () => {
  const cookie = await sessionCookieFor(freshLearner())

  const en = visibleText(await (await fetch(`${BASE_URL}/en/learn`, { headers: { cookie } })).text())
  const ko = visibleText(await (await fetch(`${BASE_URL}/ko/learn`, { headers: { cookie } })).text())

  expect(en).toContain('Visual hierarchy')
  expect(ko).toContain('시각적 위계')
  expect(en).toContain('Start with any Competency')
  expect(ko).toContain('원하는 역량부터')
  // Counted against each other rather than against a number, which is what
  // "the same set" means and what a hard-coded 4 stopped saying the moment the
  // overview grew from one Stage to three.
  expect(en.match(/Not started/g)).toHaveLength(ALL_COMPETENCIES.length + STAGE_COUNT)
  expect(ko.match(/시작 전/g)).toHaveLength(en.match(/Not started/g)!.length)
})

test('a passed Gate Quiz shows as passed, and progress survives a brand-new session', async () => {
  const email = freshLearner()
  await passQuiz(email, 'visual-hierarchy')

  // A second session for the same address — the first cookie is not reused,
  // exactly like coming back after two weeks on another day.
  const laterCookie = await sessionCookieFor(email)
  const text = visibleText(await (await fetch(`${BASE_URL}/en/learn`, { headers: { cookie: laterCookie } })).text())

  expect(text).toContain('Passed')
  expect(text).toContain('1 attempt')
  expect(text).toContain('1 / 5 done')
})

test('the labelled bar moves to the next Stage once one is complete', async () => {
  const email = freshLearner()
  for (const slug of STAGE_ONE_COMPETENCIES) {
    await passQuiz(email, slug)
  }
  await testDb.insert(schema.reports).values({ email, stage: 1, submittedAt: new Date() })

  const cookie = await sessionCookieFor(email)
  const html = await (await fetch(`${BASE_URL}/en/learn`, { headers: { cookie } })).text()
  const text = visibleText(html)

  // Stage 1 is finished, so the bar counts the Stage with work left in it and
  // says which. Before #79 it was Stage 1's for ever, and a Learner well into
  // Stage 2 read a full bar over work they had not started.
  expect(text).toContain('Stage 2 progress')
  expect(html).toContain('aria-valuenow="0"')
  expect(text).toContain('Stage 1')
  expect(text).toContain('Complete')
})

test('the bar reads 100% only when every Stage is complete', async () => {
  const email = freshLearner()
  for (const stage of content.config.stages) {
    for (const slug of stage.competencies) await passQuiz(email, slug)
    await testDb.insert(schema.reports).values({ email, stage: stage.stage, submittedAt: new Date() })
  }

  const cookie = await sessionCookieFor(email)
  const html = await (await fetch(`${BASE_URL}/en/learn`, { headers: { cookie } })).text()

  // Nothing is unfinished, so the bar rests on the last Stage rather than
  // bouncing back to the first.
  expect(visibleText(html)).toContain(`Stage ${content.config.stages.length} progress`)
  expect(html).toContain('style="width:100%"')
  expect(visibleText(html).match(/Complete/g)).toHaveLength(STAGE_COUNT)
})

test('the report panel stays locked until every quiz passes and remains revisitable after submission', async () => {
  const email = freshLearner()
  const lockedCookie = await sessionCookieFor(email)
  const locked = await (await fetch(`${BASE_URL}/en/learn`, { headers: { cookie: lockedCookie } })).text()

  expect(locked).toContain('data-report-status="locked"')
  // The panel offers no way in while locked. The sidebar ahead of the page
  // does link it, to the locked screen that says why.
  expect(locked.slice(locked.indexOf('<main'))).not.toContain('href="/en/audit/1"')

  for (const slug of STAGE_ONE_COMPETENCIES) {
    await passQuiz(email, slug)
  }
  await testDb.insert(schema.reports).values({ email, stage: 1, submittedAt: new Date() })

  const submittedCookie = await sessionCookieFor(email)
  const submitted = await (
    await fetch(`${BASE_URL}/en/learn`, { headers: { cookie: submittedCookie } })
  ).text()

  expect(submitted).toContain('data-report-status="submitted"')
  // Per Stage since #79: `/en/audit` alone redirects to whichever Stage is
  // unfinished, which is not the row the Learner pressed.
  expect(submitted).toContain('href="/en/audit/1"')
  expect(visibleText(submitted)).toContain('Submitted')
})

test("one Learner's progress never colours another's overview", async () => {
  const accomplished = freshLearner()
  for (const slug of STAGE_ONE_COMPETENCIES) {
    await passQuiz(accomplished, slug)
  }

  const strangerCookie = await sessionCookieFor(freshLearner())
  const text = visibleText(
    await (await fetch(`${BASE_URL}/en/learn`, { headers: { cookie: strangerCookie } })).text(),
  )

  expect(text.match(/Not started/g)).toHaveLength(ALL_COMPETENCIES.length + STAGE_COUNT)
  expect(text).not.toContain('Passed')
})

test('the Competency page shows objective, role hint, questions and the article link', async () => {
  const cookie = await sessionCookieFor(freshLearner())

  const response = await fetch(`${BASE_URL}/en/learn/visual-hierarchy`, { headers: { cookie } })
  const html = await response.text()
  const text = visibleText(html)

  expect(response.status).toBe(200)
  expect(text).toContain('Afterwards, you can')
  expect(text).toContain('Where to point it')
  expect(text).toContain('Carry these questions into the article')
  expect(html).toContain('nngroup.com')
})

test('the Competency page links to the UX Psychology sections behind it, in both languages', async () => {
  const cookie = await sessionCookieFor(freshLearner())

  for (const lang of ['en', 'ko'] as const) {
    const html = await (await fetch(`${BASE_URL}/${lang}/learn/visual-hierarchy`, { headers: { cookie } })).text()
    expect(visibleText(html)).toContain(lang === 'en' ? 'Background in UX Psychology' : '바탕이 되는 UX 심리학')
    // Sections 1 to 3 declare visual hierarchy; each is one link to its anchor.
    for (const id of [1, 2, 3]) expect(html, `${lang} s${id}`).toContain(`href="/${lang}/psychology#s${id}"`)
  }
})

test('the browser-translation notice appears for Korean-language Learners and never for English', async () => {
  const cookie = await sessionCookieFor(freshLearner())

  const ko = visibleText(
    await (await fetch(`${BASE_URL}/ko/learn/visual-hierarchy`, { headers: { cookie } })).text(),
  )
  const en = visibleText(
    await (await fetch(`${BASE_URL}/en/learn/visual-hierarchy`, { headers: { cookie } })).text(),
  )

  expect(ko).toContain('번역')
  expect(en).not.toContain('번역')
})

test("every declared Competency has a page in both languages, carrying that language's own copy", async () => {
  // Nothing links to the later Stages yet — the Learn overview opens Stage 1
  // only until #79. They are reachable because the route admits any declared
  // Competency that has been authored, and a page nobody can reach yet is
  // still a page a Learner will read, so it has to hold both languages before
  // the item pools are written against it.
  const cookie = await sessionCookieFor(freshLearner())
  const { config, competencies } = loadContent(join(__dirname, '..', 'content'))
  const declared = config.stages.flatMap((entry) => entry.competencies)
  // Non-empty rather than a count. Whether Stage 3 carries a fifth Competency
  // is open — ADR-0011's follow-up leaves it for the maintainer and forbids
  // this ticket from settling it — so asserting twelve here would answer it in
  // a test file, and adding accessibility would turn an unmade decision into a
  // broken suite. What this needs from the number is only that the loop below
  // is not iterating nothing.
  expect(declared.length).toBeGreaterThan(0)

  // Fetched together rather than one after another. Twenty-four pages in a row
  // is about half this test's own budget on an idle machine and all of it on a
  // loaded one, and it read as a broken suite rather than as a slow test — the
  // shape ERR-226's checklist warns about. The pages are independent of one
  // another, so there is nothing the sequence was buying.
  const pages = await Promise.all(
    declared.flatMap((slug) =>
      (['en', 'ko'] as const).map(async (lang) => {
        const response = await fetch(`${BASE_URL}/${lang}/learn/${slug}`, { headers: { cookie } })
        return { slug, lang, status: response.status, text: visibleText(await response.text()) }
      }),
    ),
  )

  for (const { slug, lang, status, text } of pages) {
    const competency = competencies.find((entry) => entry.slug === slug)!
    expect(status, `${lang}/${slug}`).toBe(200)

    // Its own language's name and objective, not the other language's. A page
    // that renders in `ko` while showing English copy passes a status check
    // and fails the Learner.
    expect(text, `${lang}/${slug} name`).toContain(competency.name[lang])
    // The whole objective, not its opening: the Learn overview shows the first
    // sentence only, and this is the page the rest of it is one click away on.
    // A prefix match would pass on a page that cut it here too.
    expect(text, `${lang}/${slug} objective`).toContain(competency.objective[lang])
  }
})

test('a Competency declared under no Stage is not a page', async () => {
  const cookie = await sessionCookieFor(freshLearner())

  const response = await fetch(`${BASE_URL}/en/learn/not-a-competency`, { headers: { cookie } })

  expect(response.status).toBe(404)
})

// Removed here: 'a declared Competency nobody has authored yet is not a page
// either'. The route refuses on `!competency || stage === null`, and that test
// covered the first half by fetching a slug config.md declared and nobody had
// written. It was built to fail loudly the moment that stopped being possible,
// and #72 is that moment — every one of the twelve is now authored, so the
// case can no longer be reached through the repository's own content and the
// test could only have been kept alive by inventing a Competency to leave
// unwritten. The half that is still reachable is covered above. The other half
// is now covered by 'every Competency the curriculum declares is authored' in
// competencies.test.ts, which fails at the source — a slug added to config.md
// with no definition file — rather than at a 404 downstream of it.
