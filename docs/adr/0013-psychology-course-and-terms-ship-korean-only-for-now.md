---
status: accepted
---

# The UX Psychology course and its terms ship in Korean only, for now

## Background

Bilingual parity is a hard constraint (`PRODUCT.md`): every Competency, Quiz
Item, brief, Glossary entry and the Practice Page exists in English and Korean,
and no page is unlocalised.

Chloe had a reading course built outside the platform, as a private artifact
page: 36 NN/g articles from the Psychology and UX topic in nine sections, a
one-line Korean summary per article, two multiple-choice questions per article
with an explanation and the article section the answer rests on, and review
blocks drawn from earlier sections. A companion term table gathered 55 terms
from those articles beside the 31 Principle Glossary entries. Both were written
in Korean only. On 2026-12-20 she asked for both to move into the platform and
approved shipping the psychology content in Korean only for now, provided this
record exists.

## Decision

**`/<lang>/psychology` and the psychology rows of `/<lang>/glossary` are Korean
content on both language routes.** The data lives in
`content/psychology/course.json` and `content/psychology/terms.json`, in Korean.

What each route shows:

- **`/ko/psychology`** — the course, Korean throughout.
- **`/en/psychology`** — the same Korean course inside an English frame: the
  heading, introduction, labels and verdict words are English, and a notice in
  the introduction says the course is Korean only for now and that the articles
  it links to are in English. Every Korean block carries `lang="ko"`.
- **`/en/glossary`** — the 31 Principle rows in English, from the Glossary
  loader as before. The 55 psychology rows and the topic names stay Korean,
  with the English term as each row's name, and the introduction says so.
- **The language switcher** still goes to the counterpart page on both routes
  (`/en/psychology` ↔ `/ko/psychology`), never to a section root. The rule is
  unchanged; only the content behind the English address is.

**The course is beside the programme, not part of it.** No score, no stored
answer, no effect on Stage progress or Completion. It assesses nothing, so the
parity rule's main reason, that Learners in either language are tested on the
same thing at the same difficulty, does not reach it.

## Consequences

- A Jakarta Learner reading `/en/psychology` sees Korean questions. The notice
  states this rather than leaving it to be discovered, and the articles
  themselves remain readable to them.
- The exception covers this course and these terms only. A new Competency, Quiz
  Item, brief or Glossary entry still ships in both languages, and the content
  build still refuses one that does not.
- The five concepts that are both a Principle and a course term (멘탈 모델,
  멘탈 모델 관성, 근접성, 공통 영역, 인지 부하) stay one row. A Korean page shows
  the course's Korean definition; an English page shows the Principle's English
  definition.
- When an English version is written, it goes into the same files as an `en`
  field beside each Korean one, this record is superseded, and the English
  notice is removed.

## Amendment, 2026-12-21: the UI element terms, and a term table in five classes

The term table gained a second kind of non-Principle row and was regrouped. The
exception above now reads as follows.

- **The UI element terms are covered by the same exception.** 33 interface
  element names (체크박스, 콤보 상자, 모달 대화 상자 and the rest), each defined in
  our own words and citing NN/g's UI elements glossary, ship in Korean only like
  the psychology terms. Each keeps its English name as part of the row, since
  the English name is what a developer searches for.
- **The table is grouped in five classes, not by topic.** 사람의 인지, 설계 원칙,
  인지 편향, 평가와 연구 방법 and 화면 요소, each split into groups. The class and
  group names exist in both languages and render in the reader's language, so
  `/en/glossary` has English headings over Korean psychology and UI rows. The
  31 Principle rows stay bilingual, wherever they sit.
- **`/en/glossary` states it in one sentence** under the introduction: the
  psychology terms and the UI element terms are in Korean only for now, the
  Principles in both languages.
- **The course grew to 49 articles in 11 sections** and the psychology terms to
  71. The decision is unchanged for the new articles: Korean summaries and
  questions, beside the programme, assessing nothing.

When the English version is written, the UI element rows take an `en`
definition the same way the psychology rows do, and this amendment is
superseded with the rest of the record.
