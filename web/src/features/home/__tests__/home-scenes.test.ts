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
import { readFileSync } from 'node:fs'

import { afterEach, expect, it, vi } from 'vitest'

import { observeHomeScenes } from '../lib/home-scenes'

afterEach(() => {
  vi.unstubAllGlobals()
})

it('starts effects only when a section enters the viewport and releases them on exit and navigation', () => {
  const main = document.createElement('main')
  main.innerHTML =
    '<div class="platform-home"><section aria-label="Models"><section aria-label="Pricing"></section></section></div><section aria-label="Account"></section>'
  const [models, nested, account] = main.querySelectorAll('section')
  const observe = vi.fn()
  const disconnect = vi.fn()
  let change!: (entries: Partial<IntersectionObserverEntry>[]) => void
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(cb: typeof change) {
        change = cb
      }
      observe = observe
      disconnect = disconnect
    }
  )
  const detach = observeHomeScenes(main)
  expect(observe).toHaveBeenCalledWith(models)
  expect(observe).toHaveBeenCalledWith(account)
  expect(observe).not.toHaveBeenCalledWith(nested)
  expect(models).not.toHaveAttribute('data-in-view')
  change([{ target: models, isIntersecting: true }])
  expect(models).toHaveAttribute('data-in-view')
  change([
    { target: models, isIntersecting: false },
    { target: account, isIntersecting: true },
  ])
  expect(models).not.toHaveAttribute('data-in-view')
  expect(account).toHaveAttribute('data-in-view')
  detach?.()
  expect(disconnect).toHaveBeenCalledOnce()
  expect(account).not.toHaveAttribute('data-in-view')
})

it('leaves content and keyboard navigation available without visibility observers', () => {
  vi.stubGlobal('IntersectionObserver', undefined)
  const main = document.createElement('main')
  main.innerHTML = '<section><a href="/pricing">Models</a></section>'
  observeHomeScenes(main)
  expect(main.querySelector('section')?.hidden).toBe(false)
  expect(main.querySelector('a')?.tabIndex).toBe(0)
})

it('keeps visual flourishes out of the reduced motion layout', () => {
  const css = readFileSync('src/styles/signal-scenes.css', 'utf8')
  expect(css).toContain('@media (prefers-reduced-motion: no-preference)')
  expect(
    css.split('@media (prefers-reduced-motion: no-preference)')[0]
  ).not.toMatch(/\banimation:/)
  expect(css).toContain('[data-in-view]')
})
