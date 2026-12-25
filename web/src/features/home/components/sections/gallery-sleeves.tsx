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
import { useRef, type PointerEvent, type ReactNode } from 'react'

import { SignalField } from './signal-field'

type Drag = {
  pointer: number
  x: number
  y: number
  started: number
  horizontal?: boolean
}

// Keep the overlapping covers in the same focus order. Only capture the
// pointer once the gesture is horizontal so vertical scrolling stays native.
export function GallerySleeves({
  children,
  onStep,
}: {
  children: ReactNode
  onStep: (step: -1 | 1) => void
}) {
  const drag = useRef<Drag | null>(null)
  const suppressClick = useRef(false)

  function start(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return
    suppressClick.current = false
    drag.current = {
      pointer: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      started: event.timeStamp,
    }
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current
    if (!gesture || gesture.pointer !== event.pointerId) return
    const dx = event.clientX - gesture.x
    const dy = event.clientY - gesture.y
    const deck = event.currentTarget
    if (gesture.horizontal === undefined) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return
      gesture.horizontal = Math.abs(dx) > Math.abs(dy)
      suppressClick.current = true
      if (gesture.horizontal) deck.setPointerCapture?.(event.pointerId)
    }
    if (!gesture.horizontal) return
    const pull = Math.min(
      1,
      Math.max(-1, dx / Math.max(90, deck.clientWidth * 0.32))
    )
    deck.style.setProperty('--pull', String(pull))
    deck.dataset.swipe = dx < 0 ? 'left' : 'right'
  }

  function finish(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current
    if (!gesture || gesture.pointer !== event.pointerId) return
    drag.current = null
    const deck = event.currentTarget
    deck.style.removeProperty('--pull')
    delete deck.dataset.swipe
    if (event.type !== 'pointerup' || !gesture.horizontal) return
    const distance = event.clientX - gesture.x
    const threshold =
      event.timeStamp - gesture.started < 160
        ? 24
        : Math.max(36, deck.clientWidth * 0.11)
    if (Math.abs(distance) >= threshold) onStep(distance < 0 ? 1 : -1)
  }

  return (
    <div
      className='gallery-sleeves'
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={finish}
      onPointerCancel={finish}
      onLostPointerCapture={(event) => {
        if (event.target === event.currentTarget) finish(event)
      }}
      onPointerLeave={(event) => {
        if (!event.currentTarget.hasPointerCapture?.(event.pointerId)) {
          finish(event)
        }
      }}
      onClickCapture={(event) => {
        if (suppressClick.current && event.detail > 0) event.stopPropagation()
        suppressClick.current = false
      }}
    >
      <SignalField kind='sleeves' />
      <div className='gallery-record' aria-hidden='true' />
      {children}
    </div>
  )
}
