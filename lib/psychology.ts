import courseData from '../content/psychology/course.json'
import termsData from '../content/psychology/terms.json'

/**
 * The UX Psychology reading course and the psychology half of the term table,
 * both authored in Korean only (ADR-0013). Stored as data under
 * `content/psychology/` rather than written into the components, so a wording
 * fix is a content edit and the shape is checked by `test/psychology.test.ts`.
 *
 * Imported rather than read from disk: the JSON is bundled with the route
 * that uses it, so there is no file path for a deployment to lose.
 */

export interface PsychologyQuestion {
  id: string
  /** `concept` checks recall of the article; `application` puts it in a work scene. */
  kind: 'concept' | 'application'
  stem: string
  /** Four options; `answer` is the index of the right one. */
  options: string[]
  answer: number
  explanation: string
  /** The section heading of the source article the answer rests on. */
  evidence: string
}

export interface PsychologyArticle {
  /** The article's number across the whole course, 1 to 36. */
  n: number
  title: string
  url: string
  /** Estimated from the article's length; NN/g prints no reading time. */
  minutes: number
  summary: string
  questions: PsychologyQuestion[]
}

export interface PsychologySection {
  id: number
  name: string
  /**
   * The UX Practice Competencies whose psychology this section explains. The
   * Stages a section supports are read from these, and each Competency page
   * links back to the sections that name it, so the two directions cannot
   * disagree.
   */
  competencies: string[]
  articles: PsychologyArticle[]
}

/** What kind of thing a term is; the term table's type badge and filter. */
export type TermType = 'principle' | 'phenomenon' | 'bias' | 'method' | 'element'

/**
 * One row of the term table. A row either names a Principle Glossary entry
 * (`principle`), or carries a term of its own (`slug`, `ko`, `en`,
 * `definition`, and `articles` or `source`), or both: five concepts are taught
 * by the course and are also Principles, and they stay one row.
 */
export interface TermEntry {
  principle?: string
  slug?: string
  ko?: string
  en?: string
  definition?: string
  /** Course article numbers the term comes from. */
  articles?: number[]
  /** For a term no course article teaches: the page it was written from. */
  source?: string
  /** Competencies that deal with the term, for a row that is not a Principle. */
  competencies?: string[]
  /** Other rows this one links to. The link is shown on both rows. */
  related?: string[]
}

export interface TermGroup {
  id: string
  name: { ko: string; en: string }
  entries: TermEntry[]
}

/** A top-level class of the taxonomy, holding its second-level groups. */
export interface TermCategory {
  id: string
  name: { ko: string; en: string }
  groups: TermGroup[]
}

export const psychologyCourse: PsychologySection[] = (courseData as { sections: PsychologySection[] }).sections

export const termCategories: TermCategory[] = (termsData as { categories: TermCategory[] }).categories

/** Every row of the term table, in table order. */
export const termEntries: TermEntry[] = termCategories.flatMap((category) => category.groups.flatMap((group) => group.entries))

/** A row's address on the table, `/<lang>/glossary#<slug>`; a Principle's is its own slug. */
export const termSlug = (entry: TermEntry): string => entry.principle ?? entry.slug!

/** The type of a row: a Principle by what it is, every other row by the class it sits in. */
export function termType(entry: TermEntry, category: TermCategory): TermType {
  if (entry.principle) return 'principle'
  if (category.id === 'elements') return 'element'
  if (category.id === 'bias') return 'bias'
  if (category.id === 'methods') return 'method'
  return 'phenomenon'
}

/**
 * Each row's related rows, both directions: what the row lists, what lists it,
 * and the other terms taken from the same course article. In table order.
 */
export function relatedTerms(): Map<string, string[]> {
  const order = termEntries.map(termSlug)
  const links = new Map<string, Set<string>>(order.map((slug) => [slug, new Set()]))
  const link = (a: string, b: string) => {
    if (a === b) return
    links.get(a)?.add(b)
    links.get(b)?.add(a)
  }
  for (const entry of termEntries) for (const other of entry.related ?? []) link(termSlug(entry), other)
  const byArticle = new Map<number, string[]>()
  for (const entry of termEntries) {
    for (const n of entry.articles ?? []) byArticle.set(n, [...(byArticle.get(n) ?? []), termSlug(entry)])
  }
  for (const slugs of byArticle.values()) for (const a of slugs) for (const b of slugs) link(a, b)
  return new Map([...links].map(([slug, set]) => [slug, order.filter((other) => set.has(other))]))
}

/** The Stages a section supports, read from its Competencies, in Stage order. */
export function sectionStages(section: PsychologySection, stageOf: (slug: string) => number | null): number[] {
  return [...new Set(section.competencies.map(stageOf).filter((stage): stage is number => stage !== null))].sort((a, b) => a - b)
}

/** Every article by its course number, for the term table's source column. */
export const articleByNumber = new Map(
  psychologyCourse.flatMap((section) => section.articles.map((article) => [article.n, { article, section }] as const)),
)

/**
 * Three earlier questions per section, from section 1 on, as the artifact
 * course had them: drawn from every section before this one, options shuffled.
 * Drawn per request on the server, so the client renders exactly what the
 * server did and nothing is stored.
 */
export interface ReviewQuestion {
  id: string
  /** `order[i]` is the index into the question's options shown in position i. */
  order: number[]
}

export function drawReview(random: () => number = Math.random): Record<number, ReviewQuestion[]> {
  const shuffle = <T,>(items: T[]): T[] => {
    const out = items.slice()
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1))
      ;[out[i], out[j]] = [out[j], out[i]]
    }
    return out
  }
  const review: Record<number, ReviewQuestion[]> = {}
  psychologyCourse.forEach((section, index) => {
    if (index === 0) return
    const pool = psychologyCourse
      .slice(0, index)
      .flatMap((earlier) => earlier.articles.flatMap((article) => article.questions.map((question) => question.id)))
    review[section.id] = shuffle(pool)
      .slice(0, 3)
      .map((id) => ({ id, order: shuffle([0, 1, 2, 3]) }))
  })
  return review
}

/**
 * What is wrong with the psychology content, given the Principle Glossary's
 * slugs and the Competency slugs. Empty when it is sound.
 */
export function psychologyProblems(principles: Set<string>, competencies: Set<string>): string[] {
  const problems: string[] = []
  const ids = new Set<string>()
  for (const section of psychologyCourse) {
    if (section.competencies.length === 0) problems.push(`section ${section.id}: supports no Competency`)
    for (const slug of section.competencies) {
      if (!competencies.has(slug)) problems.push(`section ${section.id}: unknown Competency ${slug}`)
    }
    for (const article of section.articles) {
      if (!/^https:\/\/www\.nngroup\.com\//.test(article.url)) problems.push(`article ${article.n}: url ${article.url}`)
      if (article.questions.length !== 2) problems.push(`article ${article.n}: ${article.questions.length} questions`)
      for (const question of article.questions) {
        if (ids.has(question.id)) problems.push(`${question.id}: duplicate id`)
        ids.add(question.id)
        if (question.options.length !== 4) problems.push(`${question.id}: ${question.options.length} options`)
        if (!(question.answer >= 0 && question.answer < question.options.length)) problems.push(`${question.id}: answer out of range`)
      }
    }
  }
  for (const slug of competencies) {
    if (!psychologyCourse.some((section) => section.competencies.includes(slug))) {
      problems.push(`Competency ${slug}: no section explains it`)
    }
  }

  const seen = new Map<string, number>()
  const slugs = new Set<string>()
  for (const category of termCategories) {
    if (category.groups.length === 0) problems.push(`terms: ${category.id} has no group`)
    for (const group of category.groups) {
      if (group.entries.length === 0) problems.push(`terms: ${group.id} is empty`)
      for (const entry of group.entries) {
        const name = entry.ko ?? entry.principle ?? '(unnamed)'
        if (entry.principle) {
          if (!principles.has(entry.principle)) problems.push(`terms: unknown principle ${entry.principle}`)
          seen.set(entry.principle, (seen.get(entry.principle) ?? 0) + 1)
          if (entry.slug !== undefined) problems.push(`terms: ${entry.principle} carries its own slug`)
        } else {
          if (!entry.slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(entry.slug)) problems.push(`terms: ${name} has no usable slug`)
          if (!entry.ko || !entry.en || !entry.definition) problems.push(`terms: ${name} is missing ko, en or definition`)
          if (!entry.articles?.length && !entry.source) problems.push(`terms: ${name} cites no article and no source`)
        }
        const own = [entry.ko, entry.en, entry.definition, entry.articles]
        if (entry.principle && own.some((field) => field !== undefined) && own.some((field) => field === undefined)) {
          problems.push(`terms: ${entry.principle} is missing ko, en, definition or articles`)
        }
        if (entry.source !== undefined && !/^https:\/\/www\.nngroup\.com\//.test(entry.source)) {
          problems.push(`terms: ${name} source ${entry.source}`)
        }
        const slug = termSlug(entry)
        if (slugs.has(slug)) problems.push(`terms: duplicate slug ${slug}`)
        slugs.add(slug)
        for (const n of entry.articles ?? []) {
          if (!articleByNumber.has(n)) problems.push(`terms: ${name} cites article ${n}, which the course does not hold`)
        }
        for (const slug of entry.competencies ?? []) {
          if (!competencies.has(slug)) problems.push(`terms: ${name} names unknown Competency ${slug}`)
        }
      }
    }
  }
  for (const entry of termEntries) {
    for (const other of entry.related ?? []) {
      if (!slugs.has(other)) problems.push(`terms: ${termSlug(entry)} relates to unknown ${other}`)
    }
  }
  for (const slug of principles) {
    if (seen.get(slug) !== 1) problems.push(`terms: principle ${slug} appears ${seen.get(slug) ?? 0} times`)
  }
  return problems
}
