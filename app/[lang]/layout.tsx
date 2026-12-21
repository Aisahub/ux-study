import type { Metadata } from 'next'
import { Gowun_Batang } from 'next/font/google'
import localFont from 'next/font/local'
import { notFound } from 'next/navigation'

import { SiteHeader } from './site-header'
import { LANGUAGES, isLanguage, type Language } from '@/lib/language'
import '../globals.css'

/**
 * next/font's metadata lists no `korean` subset for either family, so naming
 * subsets here would fetch the Latin ranges alone and every Hangul glyph would
 * silently fall back to a system face — which on the display font would lose
 * the serif that carries this design's only ornament. Omitting `subsets`
 * requires `preload: false`, and that combination fetches the whole face.
 */
const display = Gowun_Batang({
  weight: ['400', '700'],
  preload: false,
  variable: '--font-display',
})

/**
 * Pretendard, self-hosted from `app/fonts` (SIL OFL, see Pretendard-OFL.txt).
 * It is not on Google Fonts, so there is no next/font/google path for it.
 *
 * Two weights only, and the KS X 1001 subset rather than the full face: each
 * Korean weight is ~262KB, so a third would have cost more than the design
 * gains from it. Anything the code asks for between 400 and 700 would be
 * synthesised by the browser — a stretched fake bold that Hangul shows badly —
 * so the type scale uses these two and nothing else.
 */
const body = localFont({
  src: [
    { path: '../fonts/Pretendard-Regular.subset.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/Pretendard-Bold.subset.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-body',
  display: 'swap',
})

/**
 * The application's only shell. It sits inside the language segment because
 * ADR-0008 leaves no unlocalised page — including the `lang` attribute, which
 * a screen reader uses to choose a voice and which would be a lie if it were
 * fixed in an outer layout.
 *
 * Glass, outermost first: a soft colour field, a frosted board filling the
 * viewport with the site header sticky along its top, and the opaque cards
 * each page puts directly on the board. Depth comes from translucency and
 * shadow — see DESIGN.md, which forbids solving a soft edge with a border.
 */

const DESCRIPTION: Record<Language, string> = {
  en: 'An internal UX learning platform for Aisahub staff in Korea and Indonesia.',
  ko: 'Aisahub 한국·인도네시아 구성원을 위한 사내 UX 학습 플랫폼입니다.',
}

export function generateStaticParams() {
  return LANGUAGES.map((lang) => ({ lang }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  return {
    /*
      Every surface said "ux-study" and nothing else, so a Learner with the
      Learn board, a Gate Quiz and their notes open read three identical tabs
      and had to click to find out which was which — and every bookmark and
      history entry came out under the same name. The template is what lets a
      page contribute its own name without each of them repeating the
      platform's; `default` is what a page that has not named itself falls back
      to, which is the two routes that only ever redirect.
    */
    title: { template: '%s · ux-study', default: 'ux-study' },
    description: isLanguage(lang) ? DESCRIPTION[lang] : DESCRIPTION.en,
  }
}

export default async function LanguageLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode
  params: Promise<{ lang: string }>
}>) {
  const { lang } = await params
  // A language we do not publish is not a page. Without this the segment would
  // happily render as if it were one, in whichever language the copy defaults
  // to, and the address would be claiming something untrue.
  if (!isLanguage(lang)) notFound()

  return (
    <html lang={lang} className={`${display.variable} ${body.variable} h-full antialiased`}>
      <body className="min-h-full">
        {/* The frosted glass background board: translucent white over a blur of
            the colour field, so the blue-grey and sand behind it read through
            the glass. Its own layer rather than a filter on a wrapper, because
            `backdrop-filter` makes an element the containing block for every
            fixed-position descendant. Fixed, so the board stays still under a
            scrolling page the way the colour field behind it does. */}
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 -z-10 bg-white/32 backdrop-blur-[22px] backdrop-saturate-150"
        />

        <SiteHeader lang={lang} />

        {/* The page sits on the board itself, in the same centred column and
            with the same side margin as the header's row, so the wordmark, a
            page's title and its cards share one left edge. Until 2026-12-21 a
            brighter frosted bed held the page, inset 14px off the board; under
            the website-style header it read as a strip, a gap and a slab. */}
        <div className="mx-auto max-w-[1240px] px-4 pt-1.5 pb-card sm:px-inset">{children}</div>
      </body>
    </html>
  )
}
