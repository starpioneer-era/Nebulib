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

import { cleanup, fireEvent, render } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import { attachSectionScroll } from '../lib/section-scroll'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.useRealTimers()
  document.documentElement.style.removeProperty('scroll-padding-top')
})

function renderPage(extraHeight = 0) {
  vi.useFakeTimers()
  vi.stubGlobal('innerHeight', 800)
  vi.stubGlobal('scrollY', 0)
  document.documentElement.style.scrollPaddingTop = '60px'
  vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(
    2700
  )
  vi.spyOn(window, 'scrollTo').mockImplementation(
    (options: ScrollToOptions | number = {}) => {
      if (typeof options === 'object') window.scrollY = options.top ?? 0
    }
  )
  const page = render(
    <div ref={attachSectionScroll}>
      <main>
        <div className='platform-home'>
          <div className='platform-opening' data-testid='opening' />
          <section aria-label='Models' />
        </div>
        <section aria-label='Quickstart'>
          <pre style={{ overflowY: 'auto' }}>Example</pre>
        </section>
      </main>
    </div>
  )
  const models = page.getByRole('region', { name: 'Models' })
  const quickstart = page.getByRole('region', { name: 'Quickstart' })
  const first = page.getByTestId('opening')
  for (const [i, el] of [first, models, quickstart].entries()) {
    vi.spyOn(el, 'getBoundingClientRect').mockImplementation(
      () =>
        new DOMRect(
          0,
          60 + 740 * i + (i === 2 ? extraHeight : 0) - window.scrollY,
          1024,
          740 + (i === 1 ? extraHeight : 0)
        )
    )
  }
  return { page, models, quickstart, code: page.getByText('Example') }
}

it('allows small movements to stay between panels without browser snap-back', () => {
  const css = readFileSync('src/styles/platform-home.css', 'utf8')
  expect(css).not.toMatch(/scroll-snap-type:\s*y/)
  const { models } = renderPage()
  expect(fireEvent.wheel(models, { deltaY: 8 })).toBe(true)
  expect(fireEvent.wheel(models, { deltaY: 75 })).toBe(true)
  vi.advanceTimersByTime(900)
  expect(window.scrollTo).not.toHaveBeenCalled()
})

it('glides one panel below the header without queuing repeated wheel ticks', () => {
  const { models } = renderPage()
  fireEvent.wheel(models, { deltaY: 100 })
  vi.advanceTimersByTime(240)
  expect(window.scrollY).toBeGreaterThan(0)
  expect(window.scrollY).toBeLessThan(740)
  fireEvent.wheel(models, { deltaY: 100 })
  vi.advanceTimersByTime(800)
  expect(window.scrollY).toBe(740)
  fireEvent.wheel(models, { deltaY: -3, deltaMode: 1 })
  vi.advanceTimersByTime(800)
  expect(window.scrollY).toBe(0)
})

it.each([
  { extra: 10, target: 1490 },
  { extra: 250, target: 990 },
])('stops only for meaningful overflow ($extra px)', ({ extra, target }) => {
  const { models } = renderPage(extra)
  window.scrollY = 740
  fireEvent.wheel(models, { deltaY: 120 })
  vi.advanceTimersByTime(800)
  expect(window.scrollY).toBe(target)
})

it('lets the code scroll first and stops at the footer when it reaches the end', () => {
  const { code } = renderPage()
  window.scrollY = 1480
  vi.spyOn(code, 'scrollHeight', 'get').mockReturnValue(500)
  vi.spyOn(code, 'clientHeight', 'get').mockReturnValue(300)
  expect(fireEvent.wheel(code, { deltaY: 100 })).toBe(true)
  code.scrollTop = 200
  fireEvent.wheel(code, { deltaY: 100 })
  vi.advanceTimersByTime(800)
  expect(window.scrollY).toBe(1900)
})

it('leaves zoom and horizontal gestures alone and cancels on direct input or unmount', () => {
  const { models, page } = renderPage()
  expect(fireEvent.wheel(models, { deltaY: 100, ctrlKey: true })).toBe(true)
  expect(fireEvent.wheel(models, { deltaY: 70, deltaX: 120 })).toBe(true)
  fireEvent.wheel(models, { deltaY: 120 })
  vi.advanceTimersByTime(150)
  const position = window.scrollY
  fireEvent.keyDown(window, { key: 'Home' })
  vi.advanceTimersByTime(800)
  expect(window.scrollY).toBe(position)
  fireEvent.wheel(models, { deltaY: 120 })
  page.unmount()
  vi.advanceTimersByTime(800)
  expect(window.scrollY).toBe(position)
})
