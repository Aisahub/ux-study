'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useId, useRef, useState } from 'react'

import { SignOut } from './sign-out'
import type { Language } from '@/lib/language'

export interface AccountItem {
  href: string
  label: string
}

/**
 * The account pill, and the list it opens: the places that are this reader's
 * own (My page, Findings once earned, Maintain for a Maintainer) and signing
 * out. They were rail marks until the site header replaced the rail
 * (ADR-0014).
 *
 * A disclosure button over a list of links, not an ARIA `menu`: that role
 * promises arrow-key roving and a widget that owns focus, and these are four
 * ordinary destinations a Tab reaches in order. The list is in the page while
 * closed, only `hidden`, so its links exist before the script has run.
 *
 * Closes on Escape (focus back on the pill), on a press outside it, and when
 * one of its links is followed.
 */
export function AccountMenu({
  lang,
  label,
  initial,
  name,
  role,
  items,
  signOut,
}: {
  lang: Language
  label: string
  initial: string
  name: string
  role: string
  items: AccountItem[]
  signOut: string
}) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const box = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const id = useId()

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    const onPointer = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  return (
    <div ref={box} className="relative min-w-0">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((was) => !was)}
        // min-w-11/min-h-11 below `sm`: with the text gone the pill is its 30px
        // avatar plus 5px, under the 44px this platform teaches (ERR-206).
        className="press flex min-h-11 max-w-full min-w-11 items-center justify-center gap-2.5 rounded-full bg-surface p-[5px] text-left text-ink shadow-pill sm:min-h-0 sm:min-w-0 sm:justify-start sm:py-[5px] sm:pr-[13px] sm:pl-[5px]"
      >
        {/* The button's name starts with what it is, and still contains every
            word it shows, so a voice command naming the visible text reaches it. */}
        <span className="sr-only">{label}</span>
        <span
          aria-hidden
          className="grid size-[30px] shrink-0 place-items-center rounded-full bg-oxblood text-label font-bold text-white"
        >
          {initial}
        </span>
        {/* Below `sm` the pill is the avatar alone: there is room for exactly
            44px beside the switcher, and a truncated address is a Readability
            defect rather than a graceful degradation. */}
        <span className="hidden min-w-0 truncate text-body-sm leading-tight font-bold sm:block">
          {name}
          <span className="block text-label text-ink-2">{role}</span>
        </span>
        <svg
          viewBox="0 0 12 12"
          aria-hidden
          className={`hidden size-3 shrink-0 fill-none stroke-current stroke-[1.6] [stroke-linecap:round] [stroke-linejoin:round] sm:block ${
            open ? 'rotate-180' : ''
          }`}
        >
          <path d="M2.5 4.5 6 8l3.5-3.5" />
        </svg>
      </button>

      <div
        id={id}
        hidden={!open}
        // A followed link closes the list, so it is not left open over the
        // next page.
        onClick={(event) => {
          if ((event.target as HTMLElement).closest('a')) setOpen(false)
        }}
        className="absolute top-full right-0 z-40 mt-2 w-max min-w-[200px] rounded-card bg-surface p-2 shadow-card"
      >
        <ul className="flex flex-col gap-0.5">
          {items.map((item) => {
            const current = pathname === item.href || pathname.startsWith(`${item.href}/`)
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={current ? 'page' : undefined}
                  className={`press flex min-h-11 items-center rounded-full px-4 text-title font-bold whitespace-nowrap ${
                    current ? 'bg-sunk text-oxblood' : 'text-ink'
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            )
          })}
          <li>
            <SignOut lang={lang} label={signOut} />
          </li>
        </ul>
      </div>
    </div>
  )
}
