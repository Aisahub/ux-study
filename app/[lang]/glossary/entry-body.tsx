import type { GlossaryEntry } from '@/lib/content'
import type { Language } from '@/lib/language'

import { ExternalLink } from '../external-link'
import { COPY } from './copy'

/**
 * One entry's definition and justification sentence in one language, as a
 * definition list. Shared by the index, which shows the reader's language, and
 * by an entry's own page, which shows both.
 *
 * `labels` is passed rather than looked up from `lang`, because the index's
 * cards and an entry page's two cards decide it differently.
 */
export function EntryBody({
  entry,
  lang,
  labels,
}: {
  entry: GlossaryEntry
  lang: Language
  labels: (typeof COPY)[Language]
}) {
  return (
    <dl className="flex flex-col gap-sibling">
      <div>
        <dt className="text-label font-bold text-ink-2">{labels.definition}</dt>
        <dd lang={lang} className="mt-1 max-w-measure text-body text-ink">
          {entry.definition[lang]}
        </dd>
      </div>
      <div>
        <dt className="text-label font-bold text-ink-2">{labels.justification}</dt>
        {/* Sunk, as the quotable thing on the card: the sentence is the part a
            Learner lifts out and says, and the definition is the part they
            read. */}
        <dd lang={lang} className="mt-1.5 max-w-measure rounded-badge bg-sunk p-[17px] text-body text-ink">
          {entry.justification[lang]}
        </dd>
      </div>
    </dl>
  )
}

/** The source article, its address printed so it survives being copied as text. */
export function EntrySource({ entry, label, lang }: { entry: GlossaryEntry; label: string; lang: Language }) {
  return (
    <p className="text-body-sm text-ink-2">
      <span className="font-bold">{label}</span>{' '}
      <ExternalLink href={entry.source} lang={lang} arrow={false} className="break-all text-oxblood">
        {entry.source}
      </ExternalLink>
    </p>
  )
}
