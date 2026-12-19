'use client'

import { useEffect } from 'react'

/**
 * Writes the sticky header's height to `--hdr` on the root element. The
 * header's height is not one number: it is one row on a wide screen, two on a
 * phone, and it grows with the reader's own font size. Everything that has to
 * clear it reads the variable — anchor jumps (`scroll-padding-top`), the
 * sticky tables of contents, the term table's search row — so none of them
 * carries a copy of a height that would be wrong at the next width.
 *
 * A resize listener as well as the observer, because an observer does not fire
 * in a page that is not being painted, and `globals.css` holds a fallback for
 * the moment before this runs.
 */
export function HeaderHeight() {
  useEffect(() => {
    const header = document.getElementById('site-header')
    if (!header) return
    const write = () => document.documentElement.style.setProperty('--hdr', `${header.offsetHeight}px`)
    write()
    const observer = new ResizeObserver(write)
    observer.observe(header)
    addEventListener('resize', write)
    return () => {
      observer.disconnect()
      removeEventListener('resize', write)
    }
  }, [])
  return null
}
