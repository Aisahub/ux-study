import { notFound, redirect } from 'next/navigation'

import { requireMaintainer } from '@/lib/auth'
import { isLanguage } from '@/lib/language'

/**
 * The rail's `Maintain` mark points here, and there is no page of its own to
 * show: the section opens on its first page, the Learners list. The three
 * pages keep the addresses they had when each was a mark of its own.
 */
export default async function Maintain({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!isLanguage(lang)) notFound()
  await requireMaintainer(lang)
  redirect(`/${lang}/maintain/learners`)
}
