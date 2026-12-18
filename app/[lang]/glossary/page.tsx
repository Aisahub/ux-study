import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { requireSession } from '@/lib/auth'
import { isLanguage, type Language } from '@/lib/language'
import { content } from '@/lib/server-content'

import { COPY } from './copy'
import { EntryBody, EntrySource } from './entry-body'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  return { title: COPY[isLanguage(lang) ? lang : 'en'].heading }
}

/**
 * The Principle Glossary, whole. Until 2026-12-18 it had no page: its entries
 * appeared only as the Principle picker inside the Finding drawer, so the
 * justification sentences PRODUCT.md calls the platform's primary authored
 * asset were never shown, and there was nothing a Learner could link to.
 *
 * Sorted by the reader's own name for each Principle, since that is the word
 * they arrive looking for. Each card shows the other language's name too, and
 * links to the entry's own address, which is the one to paste (see the entry
 * page for why an address rather than an anchor).
 *
 * Signed-in only, like every surface here. The content is authored by this
 * project, but the platform as a whole sits behind the allowlist (ADR-0004).
 */
export default async function Glossary({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!isLanguage(lang)) notFound()
  await requireSession(lang)
  const copy = COPY[lang]
  const other: Language = lang === 'ko' ? 'en' : 'ko'

  const entries = [...content.glossary].sort((a, b) => a.name[lang].localeCompare(b.name[lang], lang))

  return (
    <main className="mx-auto w-full max-w-4xl px-0.5">
      <header className="px-1.5 pb-[26px]">
        <h1 className="font-serif text-display font-bold text-ink">{copy.heading}</h1>
        <p className="mt-3 max-w-measure text-body text-ink">{copy.explanation}</p>
        <p className="mt-3 text-label font-bold text-ink">{copy.count(entries.length)}</p>
      </header>

      <ul className="flex flex-col gap-[14px]">
        {entries.map((entry) => (
          <li key={entry.slug}>
            <article
              aria-labelledby={`principle-${entry.slug}`}
              className="rounded-card bg-surface p-5 shadow-card sm:p-[26px]"
            >
              <h2 id={`principle-${entry.slug}`} className="font-serif text-headline font-bold break-keep text-ink">
                {entry.name[lang]}
              </h2>
              <p lang={other} className="mt-1 text-body-sm font-bold text-ink-2">
                {entry.name[other]}
              </p>

              <div className="mt-[22px]">
                <EntryBody entry={entry} lang={lang} labels={copy} />
              </div>

              <div className="mt-4.5 flex flex-col gap-1">
                <EntrySource entry={entry} label={copy.source} />
                <Link
                  href={`/${lang}/glossary/${entry.slug}`}
                  className="inline-flex min-h-11 w-fit items-center text-label font-bold text-oxblood"
                >
                  {copy.open}
                  <span aria-hidden> →</span>
                </Link>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </main>
  )
}
