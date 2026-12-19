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
  articles: PsychologyArticle[]
}

/**
 * One row of the term table. A row either names a Principle Glossary entry
 * (`principle`), carries a psychology term of its own (`ko`, `en`,
 * `definition`, `articles`), or both: five concepts are taught by the course
 * and are also Principles, and they stay one row.
 */
export interface TermEntry {
  principle?: string
  ko?: string
  en?: string
  definition?: string
  /** Course article numbers the term comes from. */
  articles?: number[]
}

export interface TermGroup {
  id: number
  name: string
  /** The first nine groups are the course's sections and carry its numbers. */
  numbered: boolean
  entries: TermEntry[]
}

export const psychologyCourse: PsychologySection[] = (courseData as { sections: PsychologySection[] }).sections

export const termGroups: TermGroup[] = (termsData as { groups: TermGroup[] }).groups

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
 * slugs. Empty when it is sound.
 */
export function psychologyProblems(principles: Set<string>): string[] {
  const problems: string[] = []
  const ids = new Set<string>()
  for (const section of psychologyCourse) {
    for (const article of section.articles) {
      if (!/^https:\/\/www\.nngroup\.com\//.test(article.url)) problems.push(`article ${article.n}: url ${article.url}`)
      for (const question of article.questions) {
        if (ids.has(question.id)) problems.push(`${question.id}: duplicate id`)
        ids.add(question.id)
        if (question.options.length !== 4) problems.push(`${question.id}: ${question.options.length} options`)
        if (!(question.answer >= 0 && question.answer < question.options.length)) problems.push(`${question.id}: answer out of range`)
      }
    }
  }
  const seen = new Map<string, number>()
  for (const group of termGroups) {
    for (const entry of group.entries) {
      if (entry.principle) {
        if (!principles.has(entry.principle)) problems.push(`terms: unknown principle ${entry.principle}`)
        seen.set(entry.principle, (seen.get(entry.principle) ?? 0) + 1)
      }
      const own = [entry.ko, entry.en, entry.definition, entry.articles]
      if (own.some((field) => field !== undefined) && own.some((field) => field === undefined)) {
        problems.push(`terms: ${entry.ko ?? entry.en ?? entry.principle} is missing ko, en, definition or articles`)
      }
      if (!entry.principle && own.every((field) => field === undefined)) problems.push(`terms: empty entry in ${group.name}`)
      for (const n of entry.articles ?? []) {
        if (!articleByNumber.has(n)) problems.push(`terms: ${entry.ko} cites article ${n}, which the course does not hold`)
      }
    }
  }
  for (const slug of principles) {
    if (seen.get(slug) !== 1) problems.push(`terms: principle ${slug} appears ${seen.get(slug) ?? 0} times`)
  }
  return problems
}
