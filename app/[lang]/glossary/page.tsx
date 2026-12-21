import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { TABLE } from './copy'
import { TermTable, type TableGroup, type TableRow } from './term-table'
import { requireSession } from '@/lib/auth'
import { isLanguage, type Language } from '@/lib/language'
import { articleByNumber, termGroups } from '@/lib/psychology'
import { content } from '@/lib/server-content'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  return { title: TABLE[isLanguage(lang) ? lang : 'en'].title }
}

/**
 * The term table, at the address the Principle Glossary's index had (#186).
 * One table, grouped by topic: the nine sections of the UX Psychology course,
 * then 피드백과 제어, 글과 가독성 and 평가와 테스트 for the Principles the course
 * does not reach. Moved here on 2026-12-20 from the artifact page Chloe had
 * built (ADR-0014).
 *
 * Two sources, one row each. The 31 Principles come from the Glossary loader
 * (`content/glossary/*.md`), in the reader's language, and their names link to
 * the entry's own page — the address a Learner pastes, which this change keeps
 * working. The psychology terms come from `content/psychology/terms.json` and
 * are Korean only for now (ADR-0013). Five concepts are both, and stay one row:
 * the course's Korean definition on a Korean page, the Principle's own
 * definition on an English one, both sources listed.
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

  const groups: TableGroup[] = termGroups.map((group) => ({
    id: `g${group.id}`,
    num: group.numbered ? group.id : null,
    name: group.name,
    rows: group.entries.map((term, index): TableRow => {
      const entry = term.principle ? principles.get(term.principle) : undefined
      const articles = (term.articles ?? []).map((n) => articleByNumber.get(n)!)

      // A psychology term is Korean, and its English name is the term itself.
      // A Principle has both names, so the reader's comes first.
      const names: Record<Language, string> = entry ? entry.name : { ko: term.ko!, en: term.en! }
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

      const sections = [...new Map(articles.map(({ section }) => [section.id, section])).values()].sort(
        (a, b) => a.id - b.id,
      )
      const related: TableRow['related'] = [
        ...sections.map((section) => ({
          kind: copy.course,
          text: `${section.id}. ${section.name}`,
          href: `/${lang}/psychology#s${section.id}`,
          lang: 'ko' as Language,
        })),
        ...(entry?.competencies ?? []).map((slug) => ({
          kind: copy.competency,
          text: competencyName.get(slug) ?? slug,
          lang,
        })),
      ]

      return {
        key: `${group.id}-${index}`,
        name,
        href: entry ? `/${lang}/glossary/${entry.slug}` : undefined,
        definition,
        related,
        sources,
      }
    }),
  }))

  return (
    <TermTable
      groups={groups}
      copy={{
        heading: copy.heading,
        intro: copy.intro,
        toc: copy.toc,
        tocLabel: copy.tocLabel,
        search: copy.search,
        placeholder: copy.placeholder,
        count: copy.count('{n}'),
        empty: copy.empty,
        columns: copy.columns,
        sectionPrefix: copy.sectionPrefix('{n}'),
        answerSection: copy.answerSection,
        footer: copy.footer,
        psychologyHref: `/${lang}/psychology`,
      }}
    />
  )
}
