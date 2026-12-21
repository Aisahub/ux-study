import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { requireSession } from '@/lib/auth'
import { isLanguage, type Language } from '@/lib/language'
import { relatedTerms, termEntries, termSlug } from '@/lib/psychology'
import { content } from '@/lib/server-content'

import { COPY } from '../copy'
import { EntryBody, EntrySource } from '../entry-body'

export const dynamic = 'force-dynamic'

function entryOf(slug: string) {
  return content.glossary.find((entry) => entry.slug === slug) ?? null
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>
}): Promise<Metadata> {
  const { lang, slug } = await params
  const language = isLanguage(lang) ? lang : 'en'
  const entry = entryOf(slug)
  return { title: entry ? `${entry.name[language]} · ${COPY[language].heading}` : COPY[language].heading }
}

/**
 * One Principle, at an address of its own: `/<lang>/glossary/<slug>`.
 *
 * A route rather than an anchor on the index (`/glossary#slug`), and ADR-0008
 * is the reason. That ADR puts the language in the path because a Glossary
 * link pasted into a pull request has a life outside the programme, and it
 * requires the language switcher to land on the counterpart of the current
 * page, never a section root. The switcher builds the counterpart from the
 * pathname alone; a fragment is not part of it, so `#contrast` would be
 * dropped on the way across and the reader would land at the top of
 * thirty-one entries. A path segment survives the switch, a refresh, and a
 * chat client that rewrites the link.
 *
 * Both languages are shown, the reader's first. ADR-0008 accepted that a
 * pasted link opens in the sender's language on the grounds that an entry
 * "displays both language names, definitions and justification sentences by
 * design" — this page is what makes that sentence true.
 */
export default async function GlossaryEntryPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>
}) {
  const { lang, slug } = await params
  if (!isLanguage(lang)) notFound()
  await requireSession(lang)
  const entry = entryOf(slug)
  if (!entry) notFound()
  const copy = COPY[lang]
  const other: Language = lang === 'ko' ? 'en' : 'ko'
  // The term table's related terms for this Principle: another Principle opens
  // its own page, any other term its row on the table.
  const related = (relatedTerms().get(entry.slug) ?? []).map((target) => {
    const principle = entryOf(target)
    if (principle) return { href: `/${lang}/glossary/${target}`, text: principle.name[lang], lang }
    const term = termEntries.find((candidate) => termSlug(candidate) === target)!
    return { href: `/${lang}/glossary#${target}`, text: term.ko!, lang: 'ko' as Language }
  })

  return (
    <main className="mx-auto w-full max-w-4xl px-0.5">
      <header className="px-1.5 pb-card">
        <Link
          href={`/${lang}/glossary`}
          className="inline-flex min-h-11 items-center text-label font-bold text-oxblood"
        >
          <span aria-hidden>← </span>
          {copy.back}
        </Link>
        <h1 className="mt-1 font-serif text-display font-bold break-keep text-ink">{entry.name[lang]}</h1>
        <p lang={other} className="mt-2 text-title font-bold text-ink-2">
          {entry.name[other]}
        </p>
      </header>

      <div className="flex flex-col gap-sibling">
        {[lang, other].map((language) => (
          <section
            key={language}
            lang={language}
            aria-labelledby={`language-${language}`}
            className="rounded-card bg-surface p-5 sm:p-card shadow-card"
          >
            <h2 id={`language-${language}`} className="text-label font-bold text-oxblood">
              {copy.languageName[language]}
            </h2>
            <p className="mt-1 font-serif text-headline font-bold break-keep text-ink">{entry.name[language]}</p>
            <div className="mt-inset">
              {/* Each card wholly in its own language, small headings
                  included: the reader this card is for is the one who got
                  the link in the other language. */}
              <EntryBody entry={entry} lang={language} labels={COPY[language]} />
            </div>
          </section>
        ))}

        <div className="px-1.5">
          {related.length > 0 && (
            <p className="mb-2 text-body-sm text-ink-2">
              <span className="font-bold">{copy.related}</span>{' '}
              {related.map((item, i) => (
                <span key={item.href}>
                  {i > 0 && ', '}
                  <Link href={item.href} lang={item.lang} className="font-bold text-oxblood">
                    {item.text}
                  </Link>
                </span>
              ))}
            </p>
          )}
          <EntrySource entry={entry} label={copy.source} lang={lang} />
        </div>
      </div>
    </main>
  )
}
