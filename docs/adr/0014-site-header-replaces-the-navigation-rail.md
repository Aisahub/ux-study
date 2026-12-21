---
status: accepted
---

# A website-style site header replaces the navigation rail

## Background

On 2026-12-18 (#186) the navigation became a rail of at most five marks,
icon plus printed word: 학습, 용어집, 발견 (after a submitted report), 마이페이지,
and 운영 for a Maintainer, with signing out at the rail's foot. Below 640px the
marks became a fixed bottom bar and signing out moved to the top bar.

The same day Chloe had two artifact pages built in the platform's design system,
the UX Psychology course and a unified term table (ADR-0013). Both carry a
sticky website-style header: the wordmark on the left and three text links on
the right, the current one oxblood with a 2px oxblood bar under it. On
2026-12-20 she pointed at that header and asked for the platform to use it.

## Decision

**A sticky site header on the frosted board replaces the rail and the bottom
bar.** It holds, left to right: the wordmark (linking to UX 실무), three text
links, the language switcher, and the account pill.

**Three links, the same for every signed-in reader**, in this order:

| Korean | English | Address |
| --- | --- | --- |
| UX 실무 | Practice | `/<lang>/learn` |
| UX 심리학 | Psychology | `/<lang>/psychology` |
| 용어표 | Glossary | `/<lang>/glossary` |

The current link is oxblood with a 2px oxblood bar and `aria-current="page"`,
English drops the `UX` prefix because the three English words with it are 340px wide and a 320px phone row has about 300. Matched by prefix so a Competency page lights UX 실무 and a Principle's own page
lights 용어표. Links are 44px tall.

**Where the other marks went.** Into a list opened from the account pill:

- 마이페이지 / My page — always.
- 발견 / Findings — only once the reader has submitted a report, as before (#25).
- 운영 / Maintain — Maintainers only; it opens on Learners, and the maintain
  switch on those pages is unchanged. (Amended 2026-12-21: the switch became
  the sidebar, ADR-0015.)
- 로그아웃 / Sign out — the last row, still a `POST` form and never a link.

Every address that existed keeps working; only where its link sits has moved.

**On a phone** there is no bottom bar and no hamburger. The wordmark row keeps
the switcher and the pill, and the three links take a row of their own beneath
it; below `lg` that is always the arrangement. Text never shrinks to fit.

**Pages with their own table of contents** (UX 심리학, 용어표) keep it below the
sticky header: a sticky left column from `wide` (1100px) up, a sticky pill with
a 목차 button below that. The header's height is measured into `--hdr`, which
the root's `scroll-padding-top` and every sticky offset read. (Amended
2026-12-21: that table of contents becomes the site's one sidebar, which UX 실무
and 운영 now carry too, ADR-0015.)

## Consequences

- The rail's five-mark ceiling and its icon set are gone. The header has three
  destinations and the account list at most four rows; neither is near a limit.
- My page, Findings and Maintain are one press further away than they were.
  They are personal places visited occasionally, and the three links are what a
  Learner moves between while studying.
- The notebook stays off the navigation, reached from My page and each
  Competency as before.
- The English label for 용어표 is `Glossary`, the word `CONTEXT.md` reserves for
  this page. The Korean label departs from that entry's _Avoid_ list ("term
  table") because Chloe chose it; `CONTEXT.md` records the exception.
