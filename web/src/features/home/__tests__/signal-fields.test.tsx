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
import { cleanup, render } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import { SignalField } from '../components/sections/signal-field'
import { drawSignalField, type FieldKind } from '../lib/signal-fields'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

function canvasContext() {
  return {
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    ellipse: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    fillText: vi.fn(),
    fillRect: vi.fn(),
    lineTo: vi.fn(),
    moveTo: vi.fn(),
  }
}

const kinds: FieldKind[] = [
  'text',
  'images',
  'audio',
  'video',
  'sleeves',
  'hub',
  'credit',
  'help',
  'horizon',
]
it.each(kinds)(
  'draws the %s field in a fixed-size layer and restores the drawing context',
  (kind) => {
    const ctx = canvasContext()
    drawSignalField(kind, {
      ctx: ctx as unknown as CanvasRenderingContext2D,
      w: 136,
      h: 78,
      time: 1.3,
      ink: '#155bd7',
      highlight: '#f57b38',
    })
    expect(ctx.clearRect).toHaveBeenCalledWith(0, 0, 136, 78)
    expect(
      ctx.stroke.mock.calls.length +
        ctx.fillText.mock.calls.length +
        ctx.fillRect.mock.calls.length
    ).toBeGreaterThan(0)
    expect(ctx.save.mock.calls.length).toBe(ctx.restore.mock.calls.length)
  }
)

it('only redraws visible art, respects both pause controls and cleans up on navigation', async () => {
  const ctx = canvasContext()
  const motion = Object.assign(new EventTarget(), { matches: false })
  vi.stubGlobal('matchMedia', () => motion)
  const request = vi.fn(() => 24)
  const cancel = vi.fn()
  vi.stubGlobal('requestAnimationFrame', request)
  vi.stubGlobal('cancelAnimationFrame', cancel)
  let update!: (entries: Partial<IntersectionObserverEntry>[]) => void
  const stop = vi.fn()
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: typeof update) {
        update = callback
      }
      observe() {}
      disconnect = stop
    }
  )
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    }
  )
  const { container, unmount } = render(
    <main className='signal-home'>
      <section className='signal-hero' data-paused='true' />
      <SignalField kind='text' />
    </main>
  )
  const canvas = container.querySelector('canvas')
  const hero = container.querySelector('section')
  if (!hero || !canvas) throw new Error('Expected the hero and field to mount')
  expect(canvas).toHaveAttribute('aria-hidden', 'true')
  Object.defineProperties(canvas, {
    clientWidth: { value: 230 },
    clientHeight: { value: 86 },
    getContext: { value: () => ctx },
  })
  expect(ctx.clearRect).not.toHaveBeenCalled()
  update([{ isIntersecting: true }])
  expect(ctx.clearRect).toHaveBeenCalledOnce()
  expect(request).not.toHaveBeenCalled()
  hero.dataset.paused = 'false'
  await Promise.resolve()
  expect(request).toHaveBeenCalledOnce()
  motion.matches = true
  motion.dispatchEvent(new Event('change'))
  expect(cancel).toHaveBeenLastCalledWith(24)
  expect(request).toHaveBeenCalledOnce()
  motion.matches = false
  motion.dispatchEvent(new Event('change'))
  expect(request).toHaveBeenCalledTimes(2)
  update([{ isIntersecting: false }])
  expect(cancel).toHaveBeenLastCalledWith(24)
  unmount()
  expect(stop).toHaveBeenCalledOnce()
  motion.dispatchEvent(new Event('change'))
  expect(request).toHaveBeenCalledTimes(2)
})
