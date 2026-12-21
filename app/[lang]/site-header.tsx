import Link from 'next/link'

import { AccountMenu, type AccountItem } from './account-menu'
import { HeaderFrost } from './header-frost'
import { HeaderHeight } from './header-height'
import { LanguageSwitcher } from './language-switcher'
import { SiteNav, type SiteLink } from './site-nav'
import { getSession } from '@/lib/auth'
import { earnedStages } from '@/lib/findings'
import type { Language } from '@/lib/language'

const COPY: Record<
  Language,
  {
    practice: string
    psychology: string
    glossary: string
    site: string
    me: string
    findings: string
    maintain: string
    signOut: string
    learner: string
    maintainer: string
    account: string
  }
> = {
  en: {
    practice: 'Practice',
    psychology: 'Psychology',
    glossary: 'Glossary',
    site: 'Site',
    me: 'My page',
    findings: 'Findings',
    maintain: 'Maintain',
    signOut: 'Sign out',
    learner: 'Learner',
    maintainer: 'Maintainer',
    account: 'Account menu',
  },
  ko: {
    practice: 'UX 실무',
    psychology: 'UX 심리학',
    glossary: '용어표',
    site: '사이트 메뉴',
    me: '마이페이지',
    findings: '발견',
    maintain: '운영',
    signOut: '로그아웃',
    learner: '학습자',
    maintainer: '운영자',
    account: '계정 메뉴',
  },
}

/**
 * The site header (ADR-0014): a wordmark on the left, three destinations as
 * text links, then the language switcher and the account pill. It replaced
 * the five-mark rail and the phone's bottom bar on 2026-12-20, when Chloe
 * chose the website-style header the two artifact pages carried.
 *
 * Three links and no more, the same for every reader: UX 실무 (the Learn
 * board), UX 심리학 (the reading course) and 용어표 (the term table). English
 * drops the `UX` prefix (Practice, Psychology, Glossary): with it the three
 * English words are 340px and a 320px phone has 300. What the
 * rail held beyond those is a personal place or an action, so it moved behind
 * the account pill: My page, Findings once a report is submitted (#25),
 * Maintain for a Maintainer, and signing out.
 *
 * Sticky, with no surface of its own at rest and no shadow or rule under it:
 * it is the top of the board rather than a bar laid over it. Once the page
 * scrolls beneath it, it takes the board's frost (header-frost.tsx). Below `lg` the wordmark
 * row keeps the switcher and the pill and the three links take a row of their
 * own; nothing shrinks and there is no hamburger, because three words fit a
 * 320px row and hiding them would cost a tap to learn they exist.
 */
export async function SiteHeader({ lang }: { lang: Language }) {
  const session = await getSession()
  const copy = COPY[lang]

  const links: SiteLink[] = [
    { href: `/${lang}/learn`, label: copy.practice },
    { href: `/${lang}/psychology`, label: copy.psychology },
    { href: `/${lang}/glossary`, label: copy.glossary },
  ]

  const items: AccountItem[] = []
  if (session) {
    items.push({ href: `/${lang}/me`, label: copy.me })
    // Any submitted report opens the library — it then shows that Stage's shelf
    // and no other. Before that the library is an answer key (#25).
    if ((await earnedStages(session.email)).length > 0) {
      items.push({ href: `/${lang}/findings`, label: copy.findings })
    }
    // The section root sends a Maintainer to the first of the three pages.
    if (session.isMaintainer) items.push({ href: `/${lang}/maintain`, label: copy.maintain })
  }

  const wordmark = 'shrink-0 whitespace-nowrap font-serif text-title font-bold text-ink sm:text-headline'

  return (
    <header
      id="site-header"
      className="sticky top-0 z-30 in-data-scrolled:bg-white/32 in-data-scrolled:backdrop-blur-[22px] in-data-scrolled:backdrop-saturate-150"
    >
      <HeaderHeight />
      <HeaderFrost />
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-x-3 gap-y-1 px-4 sm:gap-x-inset pt-2.5 pb-0.5 sm:px-inset lg:py-2.5">
        {/* A wordmark, and a way home only for someone who has a home: a
            signed-out visitor is offered no navigation at all. */}
        {session ? (
          <Link href={`/${lang}/learn`} className={wordmark}>
            UX Study
          </Link>
        ) : (
          <span className={wordmark}>UX Study</span>
        )}

        {/* min-w-0 is what lets the account pill's `truncate` fire: a flex item
            defaults to min-width:auto and would push the pill off the edge
            instead of clipping the address inside it. */}
        <div className="ml-auto flex min-w-0 items-center gap-2.5 lg:order-3 lg:ml-0">
          <LanguageSwitcher current={lang} />
          {session && (
            <AccountMenu
              lang={lang}
              label={copy.account}
              initial={session.email.slice(0, 1).toUpperCase()}
              name={session.email.split('@')[0]}
              role={session.isMaintainer ? copy.maintainer : copy.learner}
              items={items}
              signOut={copy.signOut}
            />
          )}
        </div>

        {session && (
          <SiteNav
            links={links}
            label={copy.site}
            className="order-last basis-full lg:order-2 lg:ml-auto lg:basis-auto"
          />
        )}
      </div>
    </header>
  )
}
