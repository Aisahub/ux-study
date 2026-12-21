import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { TABLE } from './copy'
import { TermTable, type TableCategory, type TableRow } from './term-table'
import { requireSession } from '@/lib/auth'
import { isLanguage, type Language } from '@/lib/language'
import { articleByNumber, relatedTerms, termCategories, termSlug, termType, type TermEntry } from '@/lib/psychology'
import { content } from '@/lib/server-content'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  return { title: TABLE[isLanguage(lang) ? lang : 'en'].title }
}

/**
 * The term table, at the address the Principle Glossary's index had (#186).
 * Classified by what a term is rather than where it is taught (2026-12-21):
 * five classes, 사람의 인지, 설계 원칙, 인지 편향, 평가와 연구 방법 and 화면
 * 요소, each split into groups. The classes and groups are `terms.json`'s.
 *
 * Three sources, one row each. The 31 Principles come from the Glossary loader
 * (`content/glossary/*.md`), in the reader's language, with their
 * justification sentence, and their names link to the entry's own page: the
 * address a Learner pastes, which this change keeps working. The psychology
 * terms and the UI element terms come from `content/psychology/terms.json` and
 * are Korean only for now (ADR-0013). Five concepts are both a Principle and a
 * course term, and stay one row: the course's Korean definition on a Korean
 * page, the Principle's own definition on an English one, both sources listed.
 *
 * Every row has an address on the table, `#<slug>`, which its related terms
 * link to.
 *
 * Signed-in only, like every surface here (ADR-0004).
 */
export default async function Glossary({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!isLanguage(lang)) notFound()
  await requireSession(lang)
  const copy = TABLE[lang]
  const other: Language = lang === 'ko' ? 'en' : 'ko'

  const principles = new Map(content.glossary.map((entry) => [entry.slug, entry]))
  const competencyName = new Map(content.competencies.map((competency) => [competency.slug, competency.name[lang]]))
  const related = relatedTerms()

  // The name a row is linked by from another row's 관련 용어.
  const shortName = new Map<string, { text: string; lang: Language }>()
  const namesOf = (term: TermEntry): Record<Language, string> => {
    const entry = term.principle ? principles.get(term.principle) : undefined
    return entry ? entry.name : { ko: term.ko!, en: term.en! }
  }
  for (const category of termCategories) {
    for (const group of category.groups) {
      for (const term of group.entries) {
        // A Korean-only row is named in Korean on both pages, as its own row is.
        const korean = !term.principle
        shortName.set(termSlug(term), korean ? { text: term.ko!, lang: 'ko' } : { text: namesOf(term)[lang], lang })
      }
    }
  }

  const row = (term: TermEntry, category: (typeof termCategories)[number]): TableRow => {
    const entry = term.principle ? principles.get(term.principle) : undefined
    const slug = termSlug(term)
    const type = termType(term, category)
    const articles = (term.articles ?? []).map((n) => articleByNumber.get(n)!)

    // A psychology or element term is Korean, and its English name is the
    // term itself. A Principle has both names, so the reader's comes first.
    const names = namesOf(term)
    const name = { primary: names[lang], secondary: names[other], primaryLang: lang, secondaryLang: other }

    const definition =
      entry && (lang === 'en' || term.definition === undefined)
        ? { text: entry.definition[lang], lang }
        : { text: term.definition!, lang: 'ko' as Language }

    // One line per address: the course article and the Principle sometimes
    // cite the same NN/g page, and then it is printed once with both names.
    const sources: TableRow['sources'] = []
    const at = (url: string) => {
      let source = sources.find((s) => s.url === url)
      if (!source) sources.push((source = { url, badges: [], titles: [] }))
      return source
    }
    for (const { article } of articles) {
      const source = at(article.url)
      if (!source.badges.includes(copy.nng)) source.badges.push(copy.nng)
      source.titles.push(`${article.n}. ${article.title}`)
    }
    if (entry) at(entry.source).badges.push(copy.principle)
    if (term.source) at(term.source).badges.push(copy.elements)

    const competencies = entry?.competencies ?? term.competencies ?? []
    const taught: TableRow['taught'] = [
      ...competencies.map((competency) => ({
        kind: copy.competency,
        text: competencyName.get(competency) ?? competency,
        href: `/${lang}/learn/${competency}`,
        lang,
      })),
      // The exact article, not only its section: the link lands on the card.
      ...[...articles]
        .sort((a, b) => a.article.n - b.article.n)
        .map(({ article, section }) => ({
          kind: copy.course,
          text: `${section.id}. ${section.name}`,
          note: copy.articleNo(article.n),
          href: `/${lang}/psychology#a${article.n}`,
          lang: 'ko' as Language,
        })),
    ]

    return {
      slug,
      type,
      typeLabel: copy.types[type],
      name,
      href: entry ? `/${lang}/glossary/${entry.slug}` : undefined,
      definition,
      justification: entry ? { text: entry.justification[lang], lang } : undefined,
      related: (related.get(slug) ?? []).map((other) => ({ slug: other, ...shortName.get(other)! })),
      taught,
      sources,
    }
  }

  const categories: TableCategory[] = termCategories.map((category, index) => ({
    id: `c-${category.id}`,
    num: index + 1,
    name: category.name[lang],
    groups: category.groups.map((group) => ({
      id: `g-${group.id}`,
      // A class with one group, 평가와 연구 방법, shows no second heading.
      name: category.groups.length > 1 ? group.name[lang] : null,
      rows: group.entries.map((term) => row(term, category)),
    })),
  }))

  return (
    <TermTable
      categories={categories}
      lang={lang}
      copy={{
        heading: copy.heading,
        intro: copy.intro,
        notice: copy.notice,
        toc: copy.toc,
        tocLabel: copy.tocLabel,
        search: copy.search,
        placeholder: copy.placeholder,
        count: copy.count('{n}'),
        empty: copy.empty,
        columns: copy.columns,
        filter: copy.filter,
        all: copy.all,
        types: copy.types,
        justification: copy.justification,
        related: copy.related,
        taught: copy.taught,
        footer: copy.footer,
      }}
    />
  )
}
