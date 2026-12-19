import type { Language } from '@/lib/language'

/**
 * Ending the session: the last row of the account menu.
 *
 * A form and not a link, and this is the whole reason the control is shaped
 * this way: a link is something the browser will follow on its own, so an
 * `img` tag on any page — ours or anyone's — could end a Learner's session
 * without their touching it. The route refuses `GET` for the same reason; this
 * is the other half of that decision, kept next to it.
 *
 * Drawn as a row like the links above it, in ink-72% rather than ink, because
 * it is an action and not a place.
 */
export function SignOut({ lang, label }: { lang: Language; label: string }) {
  return (
    <form action={`/api/auth/signout?lang=${lang}`} method="POST">
      <button
        type="submit"
        className="press flex min-h-11 w-full items-center rounded-full px-4 text-left text-title font-bold whitespace-nowrap text-ink-2"
      >
        {label}
      </button>
    </form>
  )
}
