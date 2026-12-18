import { NavRail, type RailItem } from './nav-rail'
import { getSession } from '@/lib/auth'
import { earnedStages } from '@/lib/findings'
import type { Language } from '@/lib/language'

const COPY: Record<
  Language,
  { learn: string; glossary: string; findings: string; me: string; maintain: string }
> = {
  en: {
    learn: 'Learn',
    glossary: 'Glossary',
    findings: 'Findings',
    me: 'My page',
    maintain: 'Maintain',
  },
  ko: {
    learn: '학습',
    glossary: '용어집',
    findings: '발견',
    me: '마이페이지',
    maintain: '운영',
  },
}

/**
 * The links between the platform's surfaces.
 *
 * Without these each page is an island: a Learner who lands on the overview
 * can go deeper into a Competency and nowhere else — not to their own
 * progress, and not back out to the rest of the platform.
 *
 * Signing out is not one of these items. It is not a place, so it is not a
 * link; it sits at the foot of the rail as its own control (see nav-rail).
 * Until 2026-07-29 it lived on My page and nowhere else, which made reaching
 * that page the only way to leave.
 *
 * That page was called My progress until the same day. It was renamed because
 * the name was the duplication: it promised the sentence this overview already
 * says — every Competency's status, its attempt count, the Stage total — and
 * so restated all of it. Progress is Learn's to say; My page holds the account
 * and the attempt history (#54).
 *
 * Five marks at most, in this order: Learn, the Principle Glossary, Findings,
 * My page, and for a Maintainer one more (decided 2026-12-18, DESIGN.md). Five
 * is the ceiling the common bottom-navigation guidance sets, and it is what
 * keeps every bar slot at 44px or wider on a 320px phone. The three maintain
 * pages were three marks of their own until then, which put a Maintainer at
 * six; they now share one, `Maintain`, and switch between themselves on its
 * page. `운영` rather than the `관리` an early mockup carried, because the role
 * is 운영자 in CONTEXT.md and `admin` is on that entry's Avoid list.
 *
 * The Glossary is here because PRODUCT.md calls it a working tool consulted
 * mid-task, and until this date it had no page at all — only a picker inside
 * the Finding drawer.
 *
 * Two surfaces are deliberately absent. The Self-Audit Report has no
 * navigation slot of its own (#20) — it is the end of Stage 1, reached from
 * the bottom of the overview, not another subject. And the Findings library
 * appears only once the reader has submitted their own report, because before
 * that it is an answer key (#25).
 *
 * Labels match the headings of the pages they lead to, rather than being
 * shortened for the bar — the platform should not fail the Consistency
 * lesson it teaches.
 *
 * Two items cannot. The Glossary's page is `Principle Glossary` / `원칙
 * 용어집`, and `Principle` alone is wider than a slot at 320px with five
 * marks; both languages take the head noun, `Glossary` / `용어집`, which
 * CONTEXT.md reserves for this one thing, so the short form names nothing
 * else. The Findings library's reason is recorded here rather than left to
 * be re-decided: `What colleagues found` wants three lines in a bottom-bar
 * slot that holds two — 57px wide at 375px with the six marks there were
 * when this was decided, and `colleagues` alone still fills a five-mark slot.
 * Korean's heading would fit in its two, but a label that works in only one of the two scripts is what the Two-Script Rule refuses,
 * so neither language takes the heading. Both name the record instead:
 * `Findings`, and 발견 — the spelling CONTEXT.md fixes for Korean copy, and
 * the one the drawer a Learner writes into already uses. This slot said the
 * English `Finding` until 2026-08-14, on every Korean page, for as long as
 * the rail has existed.
 *
 * The Korean heading was the sentence `동료들이 찾아낸 것` when this was
 * decided, and is the noun phrase `동료의 발견` since the register pass. The
 * split survives the change: it rests on English needing three lines, which
 * it still does, and the Korean label is now that heading's own head noun
 * rather than a different word.
 */
export async function PlatformNav({ lang }: { lang: Language }) {
  const session = await getSession()
  // Signed out: the sign-in and not-enrolled pages have nowhere to go yet.
  if (!session) return <div />
  const copy = COPY[lang]

  // Shared with the page's own progress read, so the rows are fetched once.
  const earned = await earnedStages(session.email)

  const items: RailItem[] = [
    { id: 'learn', href: `/${lang}/learn`, label: copy.learn },
    { id: 'glossary', href: `/${lang}/glossary`, label: copy.glossary },
  ]

  // Any submitted report opens the library — it then shows that Stage's shelf
  // and no other. The link is a door to what they have earned, so the check
  // for what that is belongs behind it, not here.
  if (earned.length > 0) {
    items.push({ id: 'findings', href: `/${lang}/findings`, label: copy.findings })
  }

  items.push({ id: 'me', href: `/${lang}/me`, label: copy.me })

  // One mark for all three maintain pages. Its href is the section root, which
  // sends a Maintainer to the first of them; the mark stays lit on every page
  // beneath it because the rail matches by prefix.
  if (session.isMaintainer) {
    items.push({ id: 'maintain', href: `/${lang}/maintain`, label: copy.maintain })
  }

  return <NavRail items={items} lang={lang} />
}
