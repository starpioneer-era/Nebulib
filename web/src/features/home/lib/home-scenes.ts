/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
/** Observe the existing scroll panels without adding wrappers or hiding their links. */
export function observeHomeScenes(main: HTMLElement | null) {
  if (!main || typeof IntersectionObserver === 'undefined') return
  const sections = main.querySelectorAll(
    ':scope > section, .platform-home > section'
  )
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        entry.target.toggleAttribute('data-in-view', entry.isIntersecting)
      }
    },
    { rootMargin: '-8% 0px -8% 0px' }
  )
  sections.forEach((section) => observer.observe(section))
  return () => {
    observer.disconnect()
    sections.forEach((section) => section.removeAttribute('data-in-view'))
  }
}
