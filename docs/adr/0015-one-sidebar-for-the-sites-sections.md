---
status: accepted
---

# One sidebar for the site's sections

## Background

After ADR-0014 three surfaces listed sibling places in three different ways:
UX 심리학 and 용어표 had a sticky table of contents (`section-toc.tsx`), 운영 had
a three-segment switch above its pages, and UX 실무 had nothing beside its
pages, so moving between Competencies meant going back to the overview. On
2026-12-21 Chloe approved one sidebar component for UX 실무, UX 심리학, 용어표 and
운영, with no sidebar on the Gate Quiz attempt and the Self-Audit Report
composing screen.

## Decision

**One component, `app/[lang]/side-nav.tsx`,** in the table of contents' look:
a sticky `240px` column under the header from `wide` (1100px), the current row
a white pill with an oxblood number; below `wide`, a pill naming the current row
that opens the same list. It takes two levels (group heading and rows), rows
that are route links (current by pathname, exact or by prefix) or in-page
anchors (current by scroll position), an optional trailing status, and a set
of hidden ids so a filter can drop rows or whole groups.

**UX 실무** gets it from `learn/layout.tsx`, so no page changed for it: 전체 진행,
then per Stage its four Competencies with the Learner's own standing (passed,
in progress, or nothing for not started; the same records the overview reads,
ADR-0005) and its 자가 점검 리포트. It is not drawn on a Gate Quiz attempt. The
Competency's notes panel and quiz doorstep keep it, with the Competency lit:
they are the same subject. The Self-Audit Report and the Findings library live
outside `/learn` and do not carry it; Findings is a personal library reached
from the account menu, not a step in the programme.

**운영** replaces its three-segment switch with the sidebar; the switch is
deleted. The rest of ADR-0014 stands: the header, its three links and the
account menu are unchanged.

**UX 심리학 and 용어표** move from `section-toc.tsx` to this component, which is
deleted. Their rows are in-page anchors; the term table's five classes are
each a group of the class row and its named groups, indented, so the search
and type filter drop a class whole. Their own page grids are unchanged.

## Consequences

- A layout survives navigation, so the Gate Quiz actions revalidate the
  `/[lang]/learn` layout when an attempt starts or is submitted; otherwise the
  sidebar would show a status from before the attempt.
- The Learner's progress is read twice on an overview request (layout and
  page). It is one small query per Learner; cache it if it ever shows up.
- The Competency page keeps its own "전체 역량 보기" back chip, which the sidebar
  now duplicates from `wide`; whether to drop it is a separate decision.
