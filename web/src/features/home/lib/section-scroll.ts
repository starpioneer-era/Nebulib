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
// Measure once per turn. Taller panels also have a stop at their bottom edge.
function nextStop(home: HTMLElement, direction: number) {
  const root = document.documentElement
  const inset = Number.parseFloat(getComputedStyle(root).scrollPaddingTop) || 0
  const height = window.innerHeight - inset
  // Ignore a few lines of extra padding instead of pausing for a tiny step.
  const tolerance = Math.min(48, height * 0.08)
  const start = window.scrollY
  let distance =
    direction > 0 ? root.scrollHeight - window.innerHeight - start : start
  const panels = home.querySelectorAll(
    '.platform-home > .platform-opening, .platform-home > section, main > section'
  )
  for (const panel of panels) {
    const rect = panel.getBoundingClientRect()
    if (!rect.height) continue
    const top = (rect.top - inset) * direction
    if (top > 2) distance = Math.min(distance, top)
    const bottom = (rect.bottom - window.innerHeight) * direction
    if (rect.height > height + tolerance && bottom > 2) {
      distance = Math.min(distance, bottom)
    }
  }
  return start + direction * (distance > height + tolerance ? height : distance)
}

function canScrollInside(target: EventTarget | null, direction: number) {
  if (!(target instanceof Element)) return false
  const code = target.closest('pre')
  if (!code) return false
  if (direction < 0) return code.scrollTop > 1
  return code.scrollTop + code.clientHeight < code.scrollHeight - 1
}

// React detaches the ref on navigation and when the motion preference changes.
export function attachSectionScroll(home: HTMLDivElement | null) {
  if (!home) return
  let frame = 0
  let turning = 0
  let fineUntil = 0

  function cancel() {
    cancelAnimationFrame(frame)
    turning = 0
  }

  const onWheel = (event: WheelEvent) => {
    const direction = Math.sign(event.deltaY)
    if (
      event.defaultPrevented ||
      !event.cancelable ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey ||
      Math.abs(event.deltaX) >= Math.abs(event.deltaY) ||
      canScrollInside(event.target, direction)
    ) {
      cancel()
      return
    }

    // Keep the whole gesture native if it starts with fine trackpad deltas.
    if (
      event.deltaMode === 0 &&
      (Math.abs(event.deltaY) < 48 || event.timeStamp < fineUntil)
    ) {
      fineUntil = event.timeStamp + 160
      cancel()
      return
    }

    if (turning === direction) {
      event.preventDefault()
      return
    }
    cancel()
    const from = window.scrollY
    const distance = nextStop(home, direction) - from
    if (Math.abs(distance) < 2) return
    event.preventDefault()
    turning = direction
    let previous = performance.now()
    let elapsed = 0
    const duration = Math.min(
      700,
      740 * Math.sqrt(Math.abs(distance) / window.innerHeight)
    )
    const tick = (now: number) => {
      // A slow frame should lengthen the glide slightly, not jump ahead.
      elapsed += Math.min(40, Math.max(0, now - previous))
      previous = now
      const t = Math.min(1, elapsed / duration)
      const eased = t * t * (3 - 2 * t)
      window.scrollTo({ top: from + distance * eased, behavior: 'instant' })
      if (t < 1) frame = requestAnimationFrame(tick)
      else turning = 0
    }
    frame = requestAnimationFrame(tick)
  }

  const controller = new AbortController()
  const { signal } = controller
  home.addEventListener('wheel', onWheel, { passive: false, signal })
  for (const type of ['pointerdown', 'touchstart', 'keydown', 'resize']) {
    window.addEventListener(type, cancel, { passive: true, signal })
  }
  return () => {
    controller.abort()
    cancel()
  }
}
