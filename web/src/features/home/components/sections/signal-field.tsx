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
import {
  drawSignalField,
  type Field,
  type FieldKind,
} from '../../lib/signal-fields'

// Separate the decorative clock from React renders, including tab changes.
// A paused or reduced-motion page still gets one fully drawn frame.
function attachField(canvas: HTMLCanvasElement | null) {
  const home = canvas?.closest('.signal-home')
  if (
    !canvas ||
    !home ||
    typeof IntersectionObserver === 'undefined' ||
    typeof ResizeObserver === 'undefined'
  ) {
    return
  }
  const kind = canvas.dataset.field as FieldKind
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const hero = home.querySelector('.signal-hero')
  const gallery = canvas.closest('.platform-gallery')
  let scene: Field | undefined
  let visible = false
  let frame = 0
  let previous = 0
  let speed = 1

  function tick(now: number) {
    if (!scene) return
    frame = requestAnimationFrame(tick)
    if (!previous) previous = now
    if (now - previous < 1000 / 30 - 1) return
    scene.time += (Math.min(now - previous, 100) * speed) / 1000
    previous = now
    drawSignalField(kind, scene)
  }

  function sync() {
    cancelAnimationFrame(frame)
    previous = 0
    if (!visible || document.hidden || !canvas) return
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    const width = Math.round(w * ratio),
      height = Math.round(h * ratio)
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    ctx.setTransform(width / w, 0, 0, height / h, 0, 0)
    const styles = getComputedStyle(canvas)
    scene = {
      ctx,
      w,
      h,
      time: scene?.time ?? 0,
      ink: styles.color,
      highlight: styles.borderTopColor,
    }
    speed = gallery?.getAttribute('data-playing') === 'true' ? 2.25 : 1
    drawSignalField(kind, scene)
    if (!reduced.matches && hero?.getAttribute('data-paused') !== 'true') {
      frame = requestAnimationFrame(tick)
    }
  }

  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  })
  const resize = new ResizeObserver(sync)
  const changes = new MutationObserver(sync)
  changes.observe(document.documentElement, {
    attributeFilter: ['data-carbon'],
  })
  if (hero) changes.observe(hero, { attributeFilter: ['data-paused'] })
  if (gallery) {
    changes.observe(gallery, {
      attributeFilter: ['data-playing', 'data-cover'],
    })
  }
  resize.observe(canvas)
  intersection.observe(canvas)
  reduced.addEventListener('change', sync)
  document.addEventListener('visibilitychange', sync)
  return () => {
    intersection.disconnect()
    resize.disconnect()
    changes.disconnect()
    reduced.removeEventListener('change', sync)
    document.removeEventListener('visibilitychange', sync)
    cancelAnimationFrame(frame)
  }
}

export function SignalField({ kind }: { kind: FieldKind }) {
  return (
    <canvas
      key={kind}
      className='signal-field'
      data-field={kind}
      ref={attachField}
      aria-hidden='true'
    />
  )
}
