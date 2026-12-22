---
name: ux-study
description: An internal UX learning platform whose overview page is a Studio Board, not a course dashboard.
colors:
  ground: "#EEF2F5"
  surface: "#FFFFFF"
  surface-sunk: "#F4F8F9"
  sand: "#E1D0B3"
  blue-grey: "#9BB4C0"
  khaki: "#A18D6D"
  oxblood: "#703B3B"
  ink: "#2E2723"
  ink-secondary: "rgba(46,39,35,.72)"
typography:
  display:
    fontFamily: "Gowun Batang, Nanum Myeongjo, serif"
    fontSize: "34px"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  headline-lg:
    fontFamily: "Gowun Batang, Nanum Myeongjo, serif"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Gowun Batang, Nanum Myeongjo, serif"
    fontSize: "21px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Pretendard, sans-serif"
    fontSize: "16px"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Pretendard, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "-0.008em"
  body-sm:
    fontFamily: "Pretendard, sans-serif"
    fontSize: "13.5px"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "-0.008em"
  label:
    fontFamily: "Pretendard, sans-serif"
    fontSize: "13.5px"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "0"
  micro:
    fontFamily: "Pretendard, sans-serif"
    fontSize: "13.5px"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "0.2em"
rounded:
  card: "22px"
  badge: "14px"
  pill: "999px"
spacing:
  sibling: "10px"
  inset: "16px"
  card: "20px"
  page: "20px"
components:
  button-primary:
    backgroundColor: "{colors.oxblood}"
    textColor: "#FFFFFF"
    rounded: "{rounded.pill}"
    padding: "11px 20px"
  card-surface:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "{spacing.card}"
  card-warm:
    backgroundColor: "{colors.sand}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "{spacing.card}"
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "6px 14px"
---

# Design System: ux-study

## Overview

**Creative North Star: "The Studio Board"**

A working board, not a course dashboard. The programme is self-paced and its
Stage 1 Competencies may be learned in any order. The board first shows the
whole programme, the open Stage, and total progress; beneath that, each
Competency is a practical task panel with its own learning and Gate Quiz
actions. The structure answers the returning Learner's questions without
inventing a prescribed next course or ranking anyone.

The surface it is drawn on is glass over a soft colour field: blue-grey and sand blooms lie on a near-white page, a frosted panel floats over them and lets the colour read through, and white cards float above the frost. The warmth is rationed on purpose: a single sand card per screen carries the one thing the Learner should do next. The colour lives in the atmosphere, not on the working surfaces.

This is an Operate world. Its Learners are working developers and PMs between tickets, and half of them are reading Korean while the other half read English. Expression never outranks the task, the state, or the familiar affordance. What carries the identity instead is precision: the rhythm of the spacing, the exactness of the station marks, the fact that every element on the page belongs to a container.

Confirmed anti-references: the LMS dashboard (progress ring, module card grid, streak counter, big "continue" CTA) and heavy-bordered enterprise form chrome. Both were considered and rejected.

**Key Characteristics:**
- Glass over a soft blue-grey-and-sand colour field; at most one warm card per screen
- Serif Korean display over sans body — the only decorative move in the system
- Depth, never lines: no borders anywhere
- Every status reads three ways at once — colour, shape, and words
- Light only; there is no dark theme

## Colors

Muted and papery: a cool blue-grey world with a single warm field and one deep red that means "you can act here".

### Primary
- **Oxblood** (`#703B3B`): The action colour. Primary buttons, the travelled part of the route line, a passed station's filled dot, the active navigation icon, the language currently in use. It carries text on white at 8.8:1 and on sand at 5.8:1.

### Secondary
- **Aged Sand** (`#E1D0B3`): The one warm field, spent only on the next thing to do. One sand card per screen, never two.

### Tertiary
- **Station Blue-Grey** (`#9BB4C0`): Everything real but not yet reached — unvisited station rings, the dotted line ahead, the ring on a not-yet badge, the marks beside an "in preparation" row. It fills no card: a not-yet-open card is white and says so in words. It is also the largest bloom of the colour field behind the glass.

### The colour field
The page is not a flat fill; it is a soft field of four radial blooms the frosted board floats on and shows through: blue-grey (`rgb(155 180 192)`) top-left and bottom-left, sand (`rgb(225 208 179)`) top-right, and a warm oxblood haze (`rgb(112 59 59 / 0.18)`) bottom-right, over a near-white base (`#EEF2F5`). This is where the world's blue-grey and sand live now — behind glass, not painted flat. It is `fixed`, so scrolling content passes over a still field.

### Neutral
- **Board** (`rgb(255 255 255 / 0.32)` + `blur(22px) saturate(1.5)`): The one frosted-glass surface the whole app sits on. Translucent on purpose — the colour field reads through it, softened. It runs to every viewport edge, so it is neither rounded nor shadowed: there is no edge to round. Its own `14px` inset is the breathing space the glass shows above, below and beside the content.
- **Card** (`#FFFFFF`): Every reading surface. Opaque, so cards read as solid objects floating above the frosted board.
- **Sunk** (`#F4F8F9`): Inset chips inside a card — station numbers, counters.
- **Ink** (`#2E2723`): All body copy, at 14.2:1 on white.
- **Ink 72%**: Secondary copy on white only, at 5.9:1.
- **Khaki** (`#A18D6D`): Small icons and hairline dividers. **Never text** — 3.2:1 on white fails AA at any size.

### Named Rules

**The One Warm Field Rule.** At most one sand surface per screen, and it is always the single next action. A second sand card is a bug: it means the screen has stopped saying what to do next. Some screens carry none. Inside an open Gate Quiz the next action is the item itself. The Learn overview also carries none because its four Stage 1 Competencies are independent entry points; a warm field there would invent an order that the programme does not have.

**The One Coloured Card Rule.** At most one card on any screen carries a fill. Every other card is white. Colour is scarce here on purpose — a screen with two filled cards has spent the budget that makes the next action obvious.

**The Headings Are Ink Rule.** Every heading, at every level, is ink. Not oxblood, not khaki. A coloured heading spends the action colour on something you cannot act on, and once headings are coloured the button stops being the loudest thing on the screen.

**The Oxblood Means Two Things Rule.** Deep red marks only (a) something you can act on, and (b) something you have already passed. It is never decoration, never a heading, never a border.

**The Unreadable Two Rule.** Khaki and blue-grey never carry text. Blue-grey may hold ink at any size (6.8:1) but never white (2.2:1) and never small oxblood (4.1:1 — large text only). Check the pair before inventing a new combination.

## Typography

**Display Font:** Gowun Batang (with Nanum Myeongjo, then the platform's Korean serif)
**Body Font:** Pretendard, self-hosted (SIL OFL) in Regular 400 and Bold 700 only

**Character:** A Korean serif over a Korean workhorse sans. The serif is the only ornament the system permits, and it earns its place by carrying both scripts at display size without either looking like the afterthought — which a Latin display serif paired with a Korean fallback cannot do.

### Hierarchy

Eight steps, and no ninth. The first draft of this system used thirteen sizes between 10.5px and 44px — most of them one-offs invented at the moment they were needed. That is not a scale, and a platform that teaches Consistency cannot ship one.

(This section said "seven steps, and no eighth" until 2026-07-28 while listing eight. The rule below was named after the miscount, and an audit found the ninth step it was supposed to prevent had already shipped — 11px regular in the standing visibility notice. A rule whose own name cannot count is not a rule; both are corrected here.)

- **Display** (serif, 700, 34px, 1.1, -0.02em): The page title. One per screen.
- **Headline-lg** (serif, 700, 28px, 1.15, -0.02em): The next-action card's subject. One per screen at most.
- **Headline** (serif, 700, 21px, 1.2, -0.015em): Card titles.

(The three serif steps were 44, 34 and 25px until 2026-12-22. Chloe asked for every screen to be graspable at a glance, and of two measured options she chose the one that changes only tokens: the three headings came down by about a fifth, together with the spacing rhythm below, and nothing else on the scale moved — body stays 16px, the small steps stay 13.5px, the reading measure is unchanged.)
- **Title** (sans, 700, 16px, 1.4, -0.015em): Row names — a competency inside a list. Same size as body; the weight is the difference.
- **Body** (sans, 400, 16px, 1.55, -0.008em): Prose. Objectives wrap at the reading measure (see The One Measure Rule).
- **Body-sm** (sans, 400, 13.5px, 1.55): Supporting lines — a row's one-line objective, a station's label, breadcrumbs, the standing visibility notice.
- **Label** (sans, 700, 13.5px, 1.4): Status words, counts, chips, station meta. Body-sm's size; the weight and the tighter line box are the difference. (Raised from 12px on 2026-07-29, because 12px was the hardest thing on the platform to read at arm's length and it carried every status word, count and chip — which a platform teaching Readability cannot ship. Raising the step rather than exempting a call site is what kept it one decision: the scale is still eight named steps, now over **five** distinct sizes — 34, 28, 21, 16, 13.5 since 2026-12-22 (44, 34, 25 before) — and Label pairs with Body-sm exactly as Title pairs with Body. Micro was raised to 13.5 in the same decision, so Body-sm, Label and Micro now share a size and are separated by weight, tracking and case alone.)
- **Micro** (sans, 700, 13.5px, 0.2em, usually uppercase): Kickers above a card title, English competency names under their Korean name. (Raised from 11px on 2026-07-29, in the same decision as Label. 11px was the platform's actual type floor — smaller than the step raised above it — so leaving it would have moved the complaint rather than answered it. The tracking and the case, not the size, are what set a kicker apart now. This step also had no token users at all until this change: all three call sites wrote `text-[11px]` by hand, so `--text-micro` was declared and unread, which is exactly how a step drifts without anyone deciding to move it.)

### Named Rules

**The Two Weights Rule.** The body face ships Regular (400) and Bold (700) and nothing between. A Korean weight costs ~262KB, so a third was not bought; anything else the code asks for is synthesised by the browser into a stretched fake bold, which Hangul shows badly. Weights 500, 600 and 800 do not exist in this system.

**The Fixed Scale Rule.** Every piece of type on every screen is one of the eight steps above. A size that is not on the list is not a smaller heading; it is an unfinished decision. If a case genuinely needs a ninth, add it here first.

**The One Measure Rule.** Prose is held to one reading measure, written once as `--measure` and reached through `max-w-measure` — never as a number at the call site. It carries two values because a measure is a count of characters and the two languages spend width differently: English `56ch`, Korean `40em`. `ch` measures a `0`, which in Pretendard is about half an em while Hangul is full-width, so the English value renders as ~30 Korean characters — half the line it was chosen to give. `em` is the honest unit for Korean, where one em is one character. The swap is a `:root:lang(ko)` rule, so it follows the `lang` attribute the shell already sets and no component decides it. Both values are relative to the text's own size, so a step down the scale narrows the column with it. Amended 2026-08-03; before it, `56ch` was retyped at 18 call sites and a `58ch` that this document never named had drifted into four more.

The steps are tokens, not numbers retyped at each call site: `text-display`, `text-headline-lg`, `text-headline`, `text-title`, `text-body`, `text-body-sm`, `text-label`, `text-micro`, declared once in `app/globals.css`. Each carries its own size, line height and letter spacing; weight stays an explicit `font-bold` so the two never fight over which declaration wins. A written-down scale cannot refuse an addition — that is how the ninth step arrived unnoticed — and a utility can.

Until 2026-07-29 this described an intention rather than the build: 47 type sizes were still written as bare `px` at the call site, and the Label change had to be made twice — once in the token, once by hand in every place that had copied the number out of it. They are all tokens now, and `grep -rn "text-\[[0-9.]*px\]" app lib` returning nothing is the check that keeps it that way. Two conversions moved a rendered value rather than preserving one, and are noted as such: nine button and link labels were set at the browser's default line height, which is not a step, and are now `title`; the Gate Quiz station label is now `label`, the step this document already assigns to station meta.

**The Reader's Size Rule.** The scale is declared in `rem`, against the reader's own browser default. At the default setting 1rem is 16px and every step renders at the pixel size listed above, so nothing moves for anyone who has not asked it to. A Learner who has raised their browser's default font size gets a page that answers. Accessibility is a hard line on this platform (`PRODUCT.md`), not one of the twelve Competencies; a scale nailed to px ignores the one accessibility preference a reader sets before they ever arrive. Fixed `px` in a type size is now a defect, not a shorthand.

**The White-Only Fade Rule.** Faded text (ink at 72%) is allowed on white cards and nowhere else. On the blue-grey ground the same value drops to 3.6:1 and fails; there, secondary text stays full ink and separates by weight instead.

**The Two-Script Rule.** Every heading and label must survive both Korean and English at the same box width. Korean runs shorter and taller; English runs longer and flatter. If a layout only works in one of them, it is not finished.

## Layout

A glass stack, outermost first: the colour field (page) → a frosted board filling the viewport (translucent white + `blur(22px)`, no radius, no shadow) → opaque white cards (`22px` radius, `20px` padding) sitting directly on the board. Until 2026-12-21 a brighter frosted bed (`22px` radius, inset `14px` off the board) held each page between the board and its cards; under the website-style header it read as a separate strip, a gap and a slab, and Chloe chose to remove it. The board's translucency is load-bearing — it is what makes the colour read through as glass; do not make it opaque. The page itself carries no padding: the board is the background, so anything outside it would read as a margin around the app rather than as the app.

A working stack is never split into two columns of unlike cards. Cards may share a row only when they are peers of one kind and carry no order between them — the three Stage cards on the Learn overview are the case that qualifies, and a row is right for them precisely because Stage 1, 2 and 3 are being compared rather than stepped through. Everything else reads down one column. Two side-by-side arrangements survive that rule, and neither is a sequence laid out sideways: the Self-Audit Report's, which is two *surfaces* — the Practice Page and the report drawer — rather than two columns of one page (last paragraph of this section), and the Gate Quiz item card, which is one card holding the drawn screen beside the question about it. Both are the same relationship: something being examined, and what the Learner does about it, kept in view at once. Neither has an order a row could get wrong, because the eye is meant to cross between them continuously rather than finish one and start the other.

The paired-card grid, which used to hold a content card beside its action card, was removed from the Competency page on 2026-07-28. Reading order forks at the top of every row, so a grid cannot say that one card comes after another: it had put the Gate Quiz — the last step of that page — second on a wide screen, and on a phone `order-first` handed the Learner the assessment before the article it examines. Where cards are a sequence, the sequence has to be the layout.

Content sits in a `1240px`-wide centred column. A sticky site header runs along the top of the frosted board (see Navigation); the page sits directly on the board below it, in the same `1240px` column and with the same side margin as the header's row (`16px`, `22px` from `sm`), so the wordmark, a page's title and its cards share one left edge. Since 2026-12-20 there is no rail column. The Learn overview narrows its programme directory to a centred `896px` (`max-w-4xl`) reading column so its rows remain scannable on a wide desktop.

**A board is a column; a Competency is a column; an attempt is a column.** The
Learn overview is one centred Studio Board: all three Stages establish the whole
route first, then Stage 1 expands into independent Competency task panels and
their Gate Quiz actions. Stage 2 and Stage 3 use the same information structure
and remain non-interactive as `In preparation`. A Competency page is a `720px`
column of four numbered steps, in the order the work is done: what the Learner
will be able to do, the questions to carry into the reading, the source article,
then the Gate Quiz. Since 2026-08-12 that column is one of **two panels** the
Competency holds — see The Two Panel Rule below. It takes the doorstep's width rather than the board's
because it is the same thread of reading, continued — and because its prose is
held at the reading measure either way, so a wider card would only add blank space beside a
fixed measure. The Gate Quiz doorstep and verdict are single columns of `720px`
too. A quiz is one thread with one thing to decide at a time.

**A verdict that draws screens takes `880px`** (amended 2026-08-05). The rule
above still holds for every verdict that is only read: a failed attempt names
its missed items and their article sections, so it stays the `720px` reading
column. A passed one now explains each drawn item beside the artefact the item
was about, and the artefacts are authored to a `720px` floor — inside a `720px`
column's card that leaves `664px`, so every screen was panned, on a desktop,
with the pan hint suppressed above `sm`. On the item that sets a sharp pane
against a blurred one, the pane being asked about was the half cut off.

`880px` is the wizard's own below-`wide` width and is here for the wizard's
reason: it is what this platform spends on a quiz surface carrying a drawn
screen. It stops there rather than continuing to the `1240px` content column,
because the wizard earns that width by seating the screen *beside* its options
and this card cannot — `720` of screen, a `26` gap and the `400` a column of
words needs exceed what the card holds even at `1240`. The step would buy
nothing but blank space beside two columns of prose, which is the objection
this section already raises against widening the Competency page.

The screen is capped at its floor as well as floored at it. `Frame` is
`w-full min-w-(--item-screen-floor)`, so in a wider box it stretches, and a
screen given more room than it was drawn for is no longer the arrangement the
item asked about — which on these items is the question. It sits at exactly
`720px` here, for the same reason it does in the wizard's two-column row.

The wizard is the one surface that outgrew that (amended 2026-07-28). It ran at
`880px` on the reasoning that a drawn screen is examined rather than read and
wants more room than prose; the omission was that the screen and the question
about it were stacked, so the Learner scrolled between the thing being judged
and the judgment, and by the fourth option the screen was off the top of the
window. From `wide` the wizard takes the full `1240px` content column, and from
`1200px` of window its item card lays the screen and the question in one row.
Its row tracks are written out and not left implicit: the screen spans both
rows, a spanning item's height is shared across the tracks it covers, and an
implicit `auto auto` put a share of a tall screen's surplus into the first row —
a `90px` question in a `213px` track, with its options `150px` below it instead
of `26px` (ERR-223). The first row is the question's own height; the second
takes what is left, which is where the surplus belongs. It is the same row —
the same arrangement as the Self-Audit Report's two surfaces, and for the same
reason. The options hold `400px`, the least a column of them can be read in,
and the screen takes the rest up to its `720px` floor, drawn scaled to the
column below that.

**The stacked card reads question, screen, options** (decided 2026-09-09). In
one column the markup order is the reading order, and what is being asked has
to arrive before the thing it is asked about: handed a screen with no question,
a Learner studies it for whatever they happen to notice, reads the question
underneath, and goes back up to look again for the thing it actually meant. The
row places the same three blocks rather than reflowing them — screen down the
left across both rows, question above options on the right — so the markup can
stay in the order a screen reader should hear it. Never `order`: the picture
would be the same and the reading order would be screen-then-question, which is
the fault above, said to the Learners least able to work around it.

Three earlier numbers were retired on 2026-09-09 and are recorded so they are
not reinvented. The row began at `1198px` of card — the screen floor, a `26px`
gap, the options' `400px` and the card's padding — asked of the container rather
than the viewport, which was exact and was still a private fourth band. It moved
to `wide`, which is the right kind of number and left only `439px` of a `720px`
screen showing. It is now `1200px`, which is a floor on the cost rather than a
width: it keeps three quarters of the screen in view, and below that a screen
showing less than three quarters of itself is not something an option can be
compared against, so the card stacks instead. The options also paired into two
columns above `880px` of card; the stacked card now ends with them rather than
sandwiching them, and two columns would put the fourth option level with the
first — a run of four to compare drawn as a square of four to hunt through — so
the pairing is gone. Prose is held to the reading measure in every one of these
arrangements, flush with the card's left edge, which is the screen's edge too;
it was centred in the stacked card until this date, which was a third alignment
on a card that has one.

Two consequences, both accepted. The screen sits at exactly its `720px` floor in
the two-column row rather than the `824px` a stacked `880px` card gave it — the
floor is the width the screens are authored to survive, and seeing the screen
beside the options is worth more than the `104px`. And the left column ends
where the drawn screen ends, which on a short item leaves the card taller than
its screen. Nothing is invented to fill that; the artefact is as tall as it is.

**The Two Panel Rule** (decided 2026-08-12). A Competency is two panels behind
one heading: the taught material at `/learn/<slug>`, and the Learner's own
notes at `/learn/<slug>/notes`. Both carry the same back link, title, station
chip and status; only the body below the switch changes.

Each panel is a **real address**, never a state a control toggles. The language
switcher builds its counterpart from the pathname alone, so a `?tab=` would be
dropped on the way across and a Korean Learner would silently land on the other
panel — which bilingual parity does not permit. A path segment also survives a
refresh, a bookmark and a link pasted to a colleague, and it matches how the
Gate Quiz already hangs off this route.

The cost is recorded rather than glossed: the notes panel is out of sight while
the article and the pre-reading questions are being read, and those are exactly
what a Learner is writing *about*. The single numbered column had that and was
long; this has the short column and not that. The trade was made deliberately.

**Two panels is the ceiling.** A third would make this a section index wearing
a switch, and the moment a Learner has to hunt through panels for the article,
the platform has committed the defect its own first Stage teaches. Anything
that does not belong to one of these two belongs on a page of its own.

The **maintain switch** (2026-12-18) wore the same silhouette with three
segments; it was never a panel switch, because its segments were three sibling
pages, not one subject in two versions. On 2026-12-21 the sidebar replaced it
(see Navigation), which is where sibling pages belong.

**The Studio Board Rule.** Show orientation before work: programme Stages and
progress precede the task stack. Each open Competency gets one white task panel
with a Learning Objective, status, Attempt count, Competency link, and separate
Gate Quiz action. The Self-Audit Report is the final task panel, but its
document mark keeps it distinct from the numbered Competencies.

**The No False Current Rule.** When tasks may be chosen in any order, no panel
receives a unique full-card current treatment and the page never names a
`next` Competency. Several panels may simultaneously say `In progress`; status
is encoded on each panel through its mark's colour and shape plus explicit
words. Progress describes completion, not sequence.

**The Numbered Steps Rule.** Two surfaces carry numerals, for two different
reasons, and the difference is what keeps them from contradicting each other.

On the **Competency page** the numerals say *do this, then this*: the order is
the information. They are set in the display face at the `headline` step (`21px`; `25px` before 2026-12-22), sit in a fixed
`34px` gutter (`26px` below `sm`) so the four of them line up down the left
edge of the column, and are `aria-hidden` — reading order already carries the
sequence to a screen reader, and speaking "01" before every heading would say
it twice.

The Learner's notes panel carries **no numeral at all**, and that is the rule
working rather than an exception to it. The numbers say *do this, then this*;
a `05` on the notes panel would say writing comes after the Gate Quiz, and
nothing about a note is true of that. Only what happens in order is numbered.
(For part of 2026-08-12 the notes step did stand at 04 with the gate at 05,
inside the single column. It was moved to its own panel; the trade is recorded
in The Two Panel Rule.)

On the **Learn overview** the numerals label the entries of a table of
contents, which is what that section is called. A table of contents numbers its
chapters without demanding you read chapter 3 last; the number is a stable
handle, so a Learner in Seoul and one in Jakarta can name the same Competency
without reciting its title in two languages. They ride inside the status mark
at `label` size, not in the display face, precisely so they never read as
headline steps. They are `aria-hidden` for the same reason as above.

The boundary between them is what the No False Current Rule actually forbids:
**a numeral may label an entry; it may never be the thing that says what to do
next.** That is why the Learn overview still names no `next` Competency, gives
no panel a current treatment, lets several rows say `In progress` at once, and
spends its marks on status rather than on position. Take the numbers away and
nothing about the order of that programme changes — which is the test. On a
surface where removing the numerals *would* change what a Learner does next,
they were carrying the sequence, and they are the defect the two rules exist
to refuse. (Confirmed 2026-07-28: this rule arrived with #48 saying numbering
appears nowhere but the Competency page, while the Learn overview had carried
its `01`–`04` since #43. The overview keeps them; the rule is what was
incomplete.)

One spacing rhythm throughout: `10px` between siblings, `16px` content inset off the board, `20px` inside a card. More space above a heading than below it.

**The compact rhythm** (decided 2026-12-22). The three intervals were `14`, `22` and `26px` until this date. Chloe asked for each screen to be graspable at a glance; an audit measured the Learn overview at 3.6 screens on a desktop and 7.5 on a phone, with none of its twelve quiz actions on a phone's first screen. Of two options — tokens only, or tokens plus new layouts — she chose tokens only, so the rhythm, the three serif steps, the button's and the chip's padding moved and no layout did. What did not move is the floor this platform keeps: every control stays `44px` tall (the button by `min-h-11`, not by its padding), body text stays `16px`, and the reading measure is unchanged. The back links drawn as chips measured `37px` before this pass; they now carry `chip-link`, which holds them at `44px`.

The three intervals are tokens, declared once in `app/globals.css` and reached as `sibling`, `inset` and `card` on any spacing utility (`gap-sibling`, `mt-inset`, `p-card`). Until 2026-11-19 they were typed as bare px at ~140 call sites, and `14px` was spelled two ways, `[14px]` and Tailwind's `3.5`, which are not even the same unit. `` grep -rnE "[ \"'`:](p[xytblr]?|m[xytblr]?|gap(-[xy])?|space-[xy])-\[(10|16|20)px\]" app lib `` returning nothing is the check that keeps it that way (the numbers were `14|22|26` before 2026-12-22). A value that is not one of the three is not a fourth interval; it is component-internal geometry (a button's `11px`, a chip's `6px 14px`) and belongs inside that component's class.

Desktop and mobile are equally primary. On narrow screens the site header's three links take a row of their own under the wordmark; there is no bottom bar. In the Learn directory, each Gate Quiz action drops below its Competency description and keeps a `44px` minimum touch height; the programme order itself does not change.

**The Stage Strip Rule** (decided 2026-07-28). The three Stage cards are three cards in a row from `sm`, and three rows inside one card below it. Only the container count changes with the band; the grouping does not, because the strip is one object at both. Three stacked cards cost 446px on a phone — 53% of the viewport — to say that Stage 1 is open and the other two are not written yet, and that pushed the first Competency, the only thing on the page a Learner can act on, entirely below the fold. Orientation precedes work on this board; it may not consume the screen the work needed. Any future summary strip on a narrow screen owes the same test: what does the Learner's first screen let them do?

**The strip is a way down the page** (decided 2026-09-09). Each Stage card is a link to that Stage's block in the contents below, and the progress bar carries the same link for the Stage the Learner is standing in. The strip had been orientation and nothing else: on a board three Stages long the summary said which Stage you were in and then left you to scroll for it, which is the Way back and control defect the ninth Competency teaches, committed by the page that lists it.

Three limits, and they are what keep this inside the No False Current Rule. The destination is a **Stage**, never a Competency: Stages are a sequence and this page already names the one you stand in, while the Competencies inside a Stage are peers that may be taken in any order, so nothing here may point at a next one. The cards stay **peers** — no current treatment, no `aria-current`, the same drawing on all three — because which Stage is current is the progress bar's sentence and does not want a second voice. And the strip carries **links only**: no button, on a page whose four `퀴즈 열기` pills are the Row Action Exception's one repeated action, and a fifth differently-weighted button beside them is exactly what that exception forbids.

The card is the target rather than a word inside it, because on a phone the strip is three rows in one card and a link confined to the Stage's name would be a `44px` row holding a `22px` target. It takes `.press` for the same reason any `<a>` drawn as a control does, and it wears the page's own trailing arrow: a card that navigates and looks like the read-only summary it used to be is the Perceived clickability defect, on the board that teaches it.

**The Target Is The Link Rule.** A `44px` row height belongs to whatever actually answers a tap, not to the element around it. A heading given `min-h-11` with an inline link inside it looks like a 44px target and offers 22px — which is the Perceived clickability defect this platform's fourth Competency teaches, committed by the page that lists it.

Three bands, cut by available width rather than device class (decided 2026-07-27, #38). The site header changes arrangement at `lg` (`1024px`), not at these bands: below it the wordmark row keeps the switcher and the account pill and the three links sit on a row beneath; from it everything shares one row (ADR-0014). Until 2026-12-20 this paragraph described the rail, which became a bottom bar below `640px`. From `1100px` — not Tailwind's 1024, which is exactly iPad Pro 13" portrait and would hand a portrait screen the landscape grid — the Self-Audit Report sets its two surfaces side by side, and since 2026-09-09 the Gate Quiz item card does the same — the drawn screen on the left, the question and its options on the right — from `1200px`. Those two are the only splits in the app; every other surface is one column at every width, so for them the third band changes nothing.

The quiz's `1200px` is not a fourth band and may not be used as one. A band is a claim about the platform; this is one card saying how much of its own subject it will let a row hide, and it happens to be answerable in window pixels because the card's width is a fixed subtraction from the window's. It replaced a container query at `1198px` of card — honest arithmetic from the screen's floor, the gap and the options' reading width, and still a private threshold that left a `1280px` window showing an audit in two surfaces and a quiz in one — and then `wide` itself, which is the right kind of number and cost more of the screen than the arrangement is worth.

What yields at each width is settled the same way on both. The audit fixes its report column and lets the subject take what is left; the quiz fixes the options at `400px` — the least a column of them can be read in — and gives the screen the rest, up to but never past its `720px` floor.

**A screen too big for its column is scaled, not cut** (decided 2026-09-10). The frame is laid out at its authored `720px` and then drawn whole at the size the column allows — `0.75` at a `1200px` window, `0.86` at `1280px`, `1.0` from about `1380px`. Nothing is hidden and no drag is needed.

This is not the reflow the screens are forbidden to do, and the distinction is the whole of the reason it is allowed. Reflow gives the frame a narrower viewport and the document inside re-lays-out: three panes become one, a table wraps, and in thirteen of the thirty-two items the arrangement *is* the question. Scaling changes no layout at all — type, rules, gaps and columns shrink by one factor together, so the drawing the author made is the drawing the Learner judges, smaller. It replaced panning, which preserved the arrangement equally well and hid a quarter of it: at `1200px` a Learner saw `539px` of `720px` and had to drag for the rest, mid-comparison.

Two costs, both real. The screen ends up drawn smaller than the card around it, which is a difference in size the author did not put there — it is plain at `1200px` and nearly invisible by `1280px`. And two of the ninety-six items turn on absolute type size, one setting a `10px` panel against a `14px` page and asking what the squinting means; for those the *ratio* carries the answer, and the ratio is exactly what scaling preserves.

Shrinking has a floor of `0.74`, just under the `0.749` the row's own threshold produces, so the row always scales and never cuts. Below it — a phone, a stacked card on a small tablet — the screen keeps its full size and is **panned** instead, because `0.52` on a `375px` phone would set a `14px` body face at `7px`, which is not a screen anybody can judge. That the screen can be panned is said in words whenever it is true, measured from the frame's actual overflow rather than assumed from a breakpoint.

Three bands, and no fourth. Where a component needs a threshold of its own it asks the container it is standing in, not the viewport: a fourth viewport band would be a claim about the platform, while a container query is a claim about one component, which is all such a threshold ever knows. The Gate Quiz item card's `1200px` is the one viewport threshold that is not a band, and it is written as a bare `min-[1200px]` rather than given a name for exactly that reason — a named breakpoint is an invitation for the next component to reach for it. Read it as "this card will not hide more than a quarter of its screen", which is what it was derived from and the only thing it means.

The Self-Audit Report becomes a finding-at-a-time flow below `1100px` (decided 2026-07-27, #37). The Practice Page owns the available screen until the Learner selects an element; that selection opens one focused Finding composer, and a successful save returns to the page at the same position. A floating count opens the saved Findings and final submission as their own surface. This deliberately changes the report from a document drafted beside its subject into a stream of short entries: a narrow screen cannot keep both surfaces useful, and preserving the Learner's place between entries matters more than preserving a sliver of the page while the keyboard and form cover the rest. At `1100px` and above, the established two-surface layout remains: Practice Page and report drawer side by side.

**The submitted report keeps the two surfaces** (decided 2026-09-02). Submitting used to end the arrangement: the reveal was one centred column listing what was planted and then what the Learner wrote, both as bare element identifiers, with the page they are about nowhere on screen. A Learner reading `shipping-help-text` had no way to tell which thing on the page that was. It now takes the audit's own shape — the subject on the left, the report on the right — and the report is **two panels behind one heading**, `/audit/<stage>` for what was planted and `/audit/<stage>/findings` for the Learner's own, under the Two Panel Rule and for its reasons. The frame holding the subject is a layout rather than a component each panel draws, so crossing between the panels never reloads the page being talked about; a subject that blanked and scrolled back to the top on every crossing would take away the reason for setting the two side by side at all.

Both panels are grouped by **Competency**, and both by the same one, because they are read against each other: a Learner's accumulated Competencies are their audit checklist (`PRODUCT.md`), and "every hierarchy one was found, the consistency one was missed" is a reading only a shared cut makes possible. A Finding's Competency is the one taught by the Principle the Learner selected while writing it. Nothing counts the groups — a found-count is a per-person total, which this system's own Don'ts refuse; status stays on each card, in the three channels every status here uses.

Every element is named twice on those cards: the words it shows on the page, quoted from the served document, above the identifier the record is keyed by. The identifier alone was the defect; the identifier is also what a Learner pastes into a pull request, so it stays. Beside them sits one control that marks that element on the subject — the same outline the audit's own selection draws, because a Learner has already learned what that outline means and a second treatment for one statement is the Consistency defect the third Competency teaches.

Below `1100px` the subject becomes a collapsible panel above the report rather than a column beside it, and it is open on arrival. The cost is recorded rather than glossed: a panel that started closed would put the report on the first screen, which is what a Learner came back for, but `open` is an attribute and not a style — nothing in CSS sets it per breakpoint, and driving it from a media query in the client is a flash of the wrong state on every load. The brief above the audit answered that wall with two elements, which is free for two paragraphs and would be a second copy of the subject here. So the frame is a strip instead: tall enough to hold an element in its surroundings, short enough that the panel switch and the first card are within a thumb's reach, and one tap puts it away.

## Elevation & Depth

This system separates surfaces with **depth and translucency**. There are no borders on any container — not on cards, chips, pills, badges, or the site header. One frosted board floats on the colour field; opaque white cards are lifted above it. The cards take a soft drop; the board takes none.

Every lift is a stack of at least two shadows: a short, comparatively dark **contact** shadow that makes the edge read as an edge, and a wide, very light **ambient** shadow that says how high the surface floats. A single wide blur was tried and rejected — with no contact layer the eye has nothing exact to land on, and the boundary reads as fog.

### Shadow Vocabulary
- **Card lift** (`0 1px 2px rgba(28,44,52,.13), 0 4px 8px rgba(28,44,52,.07), 0 14px 26px rgba(28,44,52,.06)`): Every white card.
- **Warm card lift** (`0 1px 2px rgba(74,46,30,.16), 0 4px 8px rgba(74,46,30,.09), 0 14px 26px rgba(74,46,30,.08)`): The sand card. Warmer and one step stronger — a shadow on a tinted surface reads weaker than the same shadow on white.
- **Pill lift** (`0 1px 2px rgba(28,44,52,.12), 0 3px 6px rgba(28,44,52,.06)`): Chips, the language switcher, the account pill.

### Named Rules

**The No-Line Rule.** No container in this system has a border. If an edge is unclear, the fix is a deeper contact shadow or a wider value gap between the surfaces — never a stroke. A drawn line reads as a form; this is an app.

**The Contact Layer Rule.** Every shadow declaration includes a layer at `≤2px` blur. A shadow without one is fog, not elevation.

## Shapes

Generously rounded and consistently so: `22px` on cards, `30px` on the outer frame, `14px` on the small inset badges, fully round on anything that behaves like a control — buttons, chips, the language switcher, the account pill. The rule is behavioural rather than decorative: **if you can press it, it is a pill; if it holds content, it is a `22px` rectangle.**

Station marks are the one place geometry carries meaning. A passed station is a filled circle, the current one a half-filled circle, an unvisited one a hollow ring, and the terminus — the Self-Audit Report — a rounded square holding a drawn sheet of paper. Shape is doing real work there — see the Do's.

The terminus was a rotated square until 2026-07-24. Geometry alone said "a different kind of stop" without saying which kind, and in the station list, where the four Competencies wear numbered rounded badges, a fifth rounded badge standing on its corner read as one more of the same. The report now carries one mark, and carries it identically on the line and in the list.

**The Filling Mark Rule** (decided 2026-07-28). Wherever a mark carries a three-state progress — the Learn directory's numbered badges, the Gate Quiz doorstep's attempt marks — the states are told by **how full the mark is**, and nothing is ever attached to it to say so:

- **not started** — an even hollow ring, blue-grey;
- **started, not finished** — an oxblood ring whose base is thickened to `5px`, so the mark reads as filling from the bottom;
- **finished** — solid oxblood.

Three silhouettes, distinguishable with no hue at all, which is the point: colour alone is unreadable to some Learners and this platform teaches that in its first Stage.

The Learn badge carried a `6px` dot in its lower-right corner for this until 2026-07-28. Two things were wrong with it. It was a second vocabulary for a state the doorstep's attempt mark already drew as a partial fill — the Consistency defect the third Competency teaches, in the list that teaches it. And a small circle stuck to the corner of a numbered badge is the notification-count pattern everywhere else on the web, so it read as an alert rather than as a state. A mark says its state by its own shape; it does not wear a second object to say it.

## Components

### Buttons
- **Shape:** Fully round (`999px`).
- **Primary:** Oxblood ground, white label at the `title` step, `11px 20px` (still `44px` tall by `min-h-11`), no lift, full width inside its card. A trailing `small` carries a quiet detail ("5문항") at 72% opacity. Drawn by one class, `button-primary`, in `app/globals.css`; the call site adds only layout (display, width, margins). (Unified 2026-11-19: the Learn directory's row buttons and two form buttons had drifted to the `label` step with a pill lift, which this line never gave a button.)
- **Hover / Focus:** Oxblood deepens; focus shows a visible ring — never removed, this platform teaches keyboard operability.

**The Answering Control Rule** (decided 2026-08-05, widened 2026-08-06). Every control deepens on hover and deepens again while pressed, and it gets that by *being* a control rather than by declaring itself one. The rule in `globals.css` reaches `button`, `summary`, `[role='button']` and the `<input>` button spellings; `.press` remains the opt-in for an `<a>` drawn as a pill, because nothing in the markup separates that from three words in a sentence. Inline text links and `<label>` are deliberately outside it.

The widening is the rule's own history and worth keeping: it shipped as `button` plus an opt-in class while its comment claimed to be global, and eleven hours later five pressable rows arrived that were neither and answered a press with silence (ERR-216, ERR-218). A rule enforced by enumeration exempts everything written after it. If a new kind of control cannot be added to the shape list, that is the signal it needs the class — not that the rule may be skipped.
- There is no secondary button. A screen has one action; anything else is a link.

**The Row Action Exception.** A directory is the one place the rule above does not hold: where a screen lists peers that may be entered in any order, each row carries the same primary button, and the repetition is the point. The Learn overview ships four (five once the report opens). This is not four competing actions — it is one action offered four times, once per independent entry point, and picking one of them out with a heavier treatment would invent the sequence the No False Current Rule exists to refuse.

The exception is narrow. It applies only to a list of peers, only to the identical action repeated, and never alongside a second differently-weighted button on the same screen. Everywhere else, one action per screen still holds. (Recorded 2026-07-28: the Layout section had described this per-row action since the Studio Board was built, while this section still said one action per screen. The build followed Layout; the rule had simply never been written down.)

### Chips
- **Style:** Drawn by the `chip` class (`chip-sunk` for the same pill sunk into a card: sunk fill, no lift). White pill, `6px 14px`, pill lift, a `label`-step word with a `15px` khaki-stroked icon. (Corrected 2026-07-29: this line read `12.5px/600` and had never matched the build. 12.5px is not a step on the scale, and 600 is a weight the Two Weights Rule says does not exist here — the code has always shipped a label-step word at 700. Naming the step instead of a number is also what stops the two drifting again.) Numerals inside a chip go bold and oxblood.
- **Use:** Read-only facts about the page — competency count, last activity, steps complete. Chips are never controls.

### Cards / Containers
- **Corner Style:** `22px`.
- **Background:** White by default; sand only when a screen has one unambiguous next action. What is real but not yet open is a white card whose marks and words say so.
- **Shadow Strategy:** See Elevation. Tinted cards take the warmer/stronger stack.
- **Border:** None. Ever.
- **Internal Padding:** `20px`.

### Navigation
- **Site header** (decided 2026-12-20, ADR-0014; it replaced the five-mark rail of 2026-12-18 because Chloe chose the website-style header her two artifact pages carried). Sticky at the top of the viewport, with no shadow and no rule under it. At rest it has no surface of its own — it is the top of the board, and a second frost there read as a separate whiter strip. Once the page scrolls beneath it, it takes the board's frost (`bg-white/32`, `blur(22px)`) so content does not run under the links unblurred. Left to right: the wordmark `UX Study` (serif, `title` step below `sm`, `headline` from `sm`), linking to UX 실무; three text links; the language switcher; the account pill. Its height is measured into `--hdr`, which the root's `scroll-padding-top` and every sticky offset below it read.
- **Destinations:** Three, the same for every signed-in reader, in this order: **UX 실무** / `Practice` (`/<lang>/learn`), **UX 심리학** / `Psychology` (`/<lang>/psychology`), **용어표** / `Glossary` (`/<lang>/glossary`). Each link is the `title` step in ink, `44px` tall with `12px` side padding; the current one is oxblood with a `2px` oxblood bar under its word and carries `aria-current="page"`, so colour is not the only channel. Matched by prefix. My page, Findings and Maintain light none of the three. 용어표 departs from `CONTEXT.md`'s _Avoid_ list by Chloe's choice; `CONTEXT.md` records it.
- **Account pill:** The white pill with the oxblood initial, the address prefix and the role (from `sm`; the avatar alone below it, still `44px`), and a caret. A disclosure button, not an ARIA menu, opening a white `22px` card under it with one `44px` pill row per destination: **마이페이지** always, **발견** only once the reader has submitted a report, **운영** for a Maintainer, then **로그아웃** in ink-72% because it is an action and not a place, still a `POST` form. The current destination's row is sunk and oxblood. It closes on Escape, on a press outside, and when a row is followed.
- **Mobile:** No bottom bar and no hamburger. Below `lg` the wordmark row keeps the switcher and the account pill and the three links take a row of their own beneath it, pulled `12px` left so the first word lines up with the wordmark. Text never shrinks to fit; the gap between the wordmark and the switcher drops to `12px` below `sm` so the row holds at `320px`.
- **Sidebar** (decided 2026-12-21, ADR-0015): one component (`app/[lang]/side-nav.tsx`) for every section that needs a list beside the page: UX 실무, 운영, UX 심리학 and 용어표. It replaced the table of contents those last two carried (`section-toc.tsx`), whose look it keeps. From `wide` it is a `240px` left column, sticky at `--hdr`, with a small ink-72% heading over the list; rows are `44px` pills, the current one a white pill with an oxblood number, carrying `aria-current="page"` for a route row and `aria-current="location"` for an in-page anchor. Rows may be indented one step at `body-sm` as second-level rows, may sit under a group heading with a quieter second line (a Stage's name and what it detects), and may end in a status: a word in ink-72% at the `label` step (진행 중, 잠김), or an oxblood check whose word is spoken but not drawn (통과, 제출 완료). A not-started row carries nothing. Below `wide` the same list sits behind a white pill naming the current row with a sunk button (the section's name) that opens it; it is a native `<details>` and closes when a row is followed or the route changes. It is a labelled `nav` landmark; groups are `role="group"` labelled by their heading, not headings or sections, so they neither precede the page's `h1` nor add landmarks. For UX 실무 and 운영 a layout places it, so it stays mounted while the reader moves between the section's pages; UX 심리학 and 용어표 are single pages and place it themselves. **UX 실무** lists 전체 진행, then per Stage its four Competencies (lit by prefix, so a Competency's notes and its quiz doorstep keep it lit) and its 자가 점검 리포트, each with the Learner's own standing; it is absent on a Gate Quiz attempt, and the Self-Audit Report and the Findings library sit outside `/learn` and never carry it. **운영** lists 학습자, 콘텐츠 상태, 허용 목록, lit by prefix. Beside the sidebar a page's column starts at the gap instead of centring, so the sidebar does not move as column widths change from page to page.
- **Table of contents:** UX 심리학 and 용어표 carry the sidebar with in-page anchor rows, current by scroll position, below `wide` as a sticky pill (UX 심리학) or a button in the term table's sticky search row. The term table's contents are two levels: its five classes, numbered, and under each the groups, indented. A class or group the search and type filter leave empty drops out of the list. Unheaded groups (the term table's classes) keep the rows' `2px` rhythm; headed groups (UX 실무's Stages) stand off by `inset`. The term table's search row takes the board's frost only once the page scrolls, like the header.
- **Term table:** One `h2` per class with its number, one `h3` per group, and under each group a card holding a four-column table (term, definition, related terms and where it is taught, sources). A row's type sits under its name as a `chip-sunk` badge; a Principle's justification sentence sits under its definition in a sunk box. A related term is an oxblood link to that row on the same page: following it clears a filter that would hide the target, scrolls to it and tints it `sunk`. The sticky row adds a **type filter** after the search field and the contents button: a white pill of segments in the language switcher's silhouette, the chosen segment oxblood, each a button with `aria-pressed` (chips are never controls, so it is not drawn as chips). Below `760px` the filter takes the row's second line and scrolls sideways rather than wrapping, so at `320px` the sticky row is never more than two lines. A class or group the search and filter leave empty disappears, with its contents entry.
- **References are links** (2026-12-21). On the reading pages every reference lands where it names: a related term on its row (or a Principle's own page from an entry page), 배우는 곳 on the Competency page or the exact UX 심리학 article card (`#a<n>`), a section's Stage on that Stage of UX 실무, a review question's source on its article card, and an answer's evidence on the NN/g article, at the section heading through a text fragment where the heading is short. A link inside the platform stays in the same tab; a link to nngroup.com goes through `ExternalLink`: a new tab, `rel="noopener noreferrer"`, the ↗ arrow, and the words "opens in a new tab" for a screen reader. An address printed as text is itself the link. Anchors land below the sticky header through the root's `scroll-padding-top` and a card's `scroll-margin`.
- **Language switcher:** A white pill holding two segments; the current language is an oxblood pill with white text, the other is plain ink. It navigates to the counterpart of the current page, never to a section root.
- **Panel switch:** The same silhouette as the language switcher, and deliberately not a new one — that control is already how this platform says "the same page, in the other version", which is exactly what a Competency's two panels are. Two segments in a white pill, the current one oxblood with white text, the other plain ink, each a link carrying `aria-current="page"` and a `44px` minimum height. Never `role="tab"`: that role promises a scripted widget where arrow keys move between panels without leaving the page, and these are navigation. A trailing count may ride a segment as a quiet detail (72% on the filled segment, ink-72% on the plain one), in the treatment the primary button's "5문항" already uses. Two surfaces carry it now — a Competency's material and notes, and a submitted Self-Audit Report's two panels — and it is deliberately one control rather than two: both say "the same subject, in the other version".

### Scrollbars
Decided 2026-12-22. Every scroll area draws one scrollbar, set once in `app/globals.css` for every element: thin, no track, a rounded **khaki** thumb at 60% that goes full khaki while the pointer is over the scroll area. Khaki because the Colors section already gives it to hairlines and small marks, which is what a scrollbar is; no new colour. The browser's own gray track was the last undesigned surface, and in the sidebar it ran as a wide gray band beside the white active pill.
- **Where:** the sidebar and its pill's dropdown list, the Gate Quiz screen's sideways pan, the term table's type filter, the audit drawer and sheet, and the page itself.
- **Never hidden.** A sideways pan has to be noticeable: the thumb is the only sign there is more to the right.
- **The sidebar keeps a gap:** `scrollbar-gutter: stable` and `8px` of right padding, so the thumb never touches the white pill and the column does not shift when the list starts to scroll.
- **Two spellings, one look:** `scrollbar-width: thin` and `scrollbar-color` for Firefox and Chromium; `::-webkit-scrollbar` at `6px` for Safari, which does not support `scrollbar-color`.

### Route Line (signature component)
The Gate Quiz's progress indicator. A horizontal run of stations uses a `4px` solid oxblood line before the current position and a `4px` dotted blue-grey line after it. Stations are `24px` marks: filled oxblood when answered and hollow blue-grey when unanswered. A `현재 위치` marker sits above the current item and is the only pointing element permitted on the page: the label is set in a sunk chip, with its point drawn rather than typed.

In a Gate Quiz the same line carries the five drawn items; an unanswered item is a hollow station the Learner can click to return to. Movement between items is a hard cut — a train arrives at the next station, it does not dissolve into it.

Two channels there, saying two different things. The **mark** says whether that item has been answered — filled oxblood if it has, a hollow blue-grey ring if it has not — and every station is clickable, answered or not, so checking an earlier answer does not mean stepping back one item at a time. The **line** says where the Learner is standing: solid up to the marker, dotted after it. They come apart on purpose, because a Learner can be on item 5 with item 2 still blank, and one channel cannot draw both. No half-filled mark appears here: "current" is what the `현재 위치` marker is for, and having the mark say it too would leave an answered item that happens to be current looking less finished than the one before it.

## Do's and Don'ts

### Do:
- **Do** encode every status three ways at once — colour, shape, and words. A passed station is oxblood **and** filled **and** labelled `통과`. This platform teaches that colour alone is unreadable to some Learners; it may not fail its own lesson.
- **Do** use a sand field only when the screen has one unambiguous next action.
- **Do** give every element a container. A control floating directly on the ground with no surface of its own is unfinished.
- **Do** pair each shadow with a `≤2px` contact layer.
- **Do** show work that does not exist yet as explicitly "not yet open" (`준비 중`), in blue-grey. Stage 2 and Stage 3 are real commitments with no content written; the interface says exactly that.
- **Do** check any new colour pairing against the measured table in Colors before using it.

### Don't:
- **Don't** draw a border on a container.
- **Don't** put text on khaki or white text on blue-grey.
- **Don't** fade text on the blue-grey ground; use full ink and change the weight.
- **Don't** add a second pointing element to a screen. One `현재 위치` marker, no arrows, no pulsing dots.
- **Don't** introduce a dark theme. This world is light-only, confirmed 2026-07-23.
- **Don't** add badges, streaks, trophies, confetti, or any per-person total. PRODUCT.md forbids ranking; this system forbids the visual vocabulary that leads back to it.
- **Don't** use blur or reduced legibility to represent "locked" or "not yet". Unavailable is stated in words, never simulated as an impairment.
