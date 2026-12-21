'use client'

import { useEffect } from 'react'

/**
 * Marks the root element `data-scrolled` once the page has moved.
 *
 * At rest the site header, and the term table's sticky search row under it,
 * have no surface of their own: they sit on the frosted board, and a second
 * frost there read as a separate, whiter strip. Once the page scrolls, content
 * passes beneath them, and they take the board's frost (`in-data-scrolled:`)
 * so text does not run under the links unblurred. On the root rather than the
 * header so that any sticky row can read it.
 */
export function HeaderFrost() {
  useEffect(() => {
    const root = document.documentElement
    const write = () => root.toggleAttribute('data-scrolled', scrollY > 0)
    write()
    addEventListener('scroll', write, { passive: true })
    return () => removeEventListener('scroll', write)
  }, [])
  return null
}
