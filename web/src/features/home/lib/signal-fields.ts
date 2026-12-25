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
import type { Category } from '@/features/pricing/capability-catalog'

export type FieldKind =
  | Category
  | 'sleeves'
  | 'hub'
  | 'credit'
  | 'help'
  | 'horizon'

export type Field = {
  ctx: CanvasRenderingContext2D
  w: number
  h: number
  time: number
  ink: string
  highlight: string
}
const turn = Math.PI * 2

function beacon({ ctx, highlight }: Field, x: number, y: number, size: number) {
  ctx.fillStyle = highlight
  for (const radius of [3, 1]) {
    ctx.globalAlpha = radius === 1 ? 1 : 0.16
    ctx.beginPath()
    ctx.arc(x, y, radius * size, 0, turn)
    ctx.fill()
  }
}

// Keep a quiet centre around the enamel icon. Each side carries the same
// travelling pulse, expressed in the native form of the model's output.
function channels(field: Field, category: Category) {
  const { ctx, w, h, time, ink, highlight } = field
  const step = { text: 10, images: 5, audio: 5, video: 6 }[category]
  const cycle = (time * 0.23 + step * 0.1) % 1
  ctx.font = '10px ui-monospace, monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (let i = 0; i * step < w / 2; i++) {
    const offset = step * (i + 0.5)
    const edge = Math.min(
      1,
      offset / Math.min(23, w * 0.085),
      (w / 2 - h * 0.42 - offset) / Math.min(14, w * 0.065)
    )
    if (edge <= 0) continue
    for (const side of [-1, 1]) {
      const x = side < 0 ? offset : w - offset
      const phase = x / w
      const pulse = Math.exp(-(((phase - cycle) * 10) ** 2))
      const wave = Math.sin(time * 2.1 + phase * 16)
      ctx.fillStyle = pulse > 0.88 ? highlight : ink
      ctx.globalAlpha = (0.35 + 0.57 * pulse) * edge
      if (category === 'audio') {
        const height =
          3 +
          (h * 0.43 + pulse * 12) *
            Math.abs(wave * Math.sin(i * 0.78 + time * 1.7))
        ctx.fillRect(x - 1.25, (h - height) / 2, 2.5, height)
      } else if (category === 'video') {
        for (const shift of [-1, 1]) {
          ctx.fillRect(x - 1.6, h * 0.5 + shift * 15, 3, 2)
        }
        const track = (i + Math.floor(time * 2)) % 5
        ctx.fillRect(x - 2, h * 0.5 - 10, track === 0 ? 1 : 4, 20)
        if (pulse > 0.9) ctx.fillRect(x - 1, h * 0.5 - 22, 2, 44)
      } else if (category === 'images') {
        for (let row = -4; row <= 4; row++) {
          const y =
            h / 2 + row * 5 + 9 * Math.sin(phase * 16 - row * 0.3 + time * 1.6)
          const size = 1.7 + 0.65 * wave + 0.8 * pulse
          ctx.globalAlpha =
            edge * (0.47 + 0.43 * pulse) * (1 - Math.abs(row) * 0.16)
          ctx.fillRect(x - size / 2, y, size, size)
        }
      } else {
        const glyphs = '01/+<>[]:=10{}'
        for (let row = -2; row <= 2; row++) {
          const index =
            i * 13 + row * 5 + Math.floor(time * 1.6 + 16 + row * phase)
          ctx.globalAlpha =
            edge * (0.55 + 0.42 * pulse) * (1 - Math.abs(row) * 0.29)
          ctx.fillText(glyphs[index % glyphs.length], x, h / 2 + row * 12)
        }
      }
    }
  }
}

// A radial waveform around the poster fan, and a smaller echo behind the FAQ.
function orbit(field: Field, compact: boolean) {
  const { ctx, w, h, time, ink } = field
  ctx.translate(w * 0.5, h * 0.5)
  ctx.rotate(compact ? -0.18 : -0.095)
  const rx = w * (compact ? 0.46 : 0.447)
  const ry = h * (compact ? 0.29 : 0.406)
  ctx.strokeStyle = ink
  ctx.lineWidth = 0.95
  for (const ratio of [1, 0.952, 0.83]) {
    ctx.globalAlpha = ratio === 1 ? 0.3 : 0.18
    ctx.beginPath()
    ctx.ellipse(0, 0, rx * ratio, ry * ratio, 0, 0, turn)
    ctx.stroke()
  }
  const count = Math.round(w * 0.57)
  const phase = time * 0.39
  ctx.fillStyle = ink
  ctx.beginPath()
  for (let i = 0; i < count; i++) {
    const theta = (i * turn) / count
    const x = rx * Math.cos(theta),
      y = ry * Math.sin(theta)
    const wave = Math.abs(
      Math.sin(theta * 6 + time) * Math.cos(theta * 15 - time * 1.4)
    )
    const peak = (Math.cos(theta * 3 - phase * 4) + 1) / 2
    const length = compact ? 0.04 : 0.012 + 0.09 * peak * wave
    ctx.moveTo(x * 1.014, y * 1.014)
    ctx.lineTo(x * (1.014 + length), y * (1.014 + length))
  }
  ctx.globalAlpha = 0.55
  ctx.stroke()
  for (let i = 0; i < 3; i++) {
    const angle = phase + (i * turn) / 3
    const x = rx * Math.cos(angle),
      y = ry * Math.sin(angle)
    ctx.globalAlpha = 0.8
    ctx.beginPath()
    ctx.ellipse(0, 0, rx, ry, 0, angle - 0.21, angle)
    ctx.stroke()
    beacon(field, x, y, Math.min(3.3, w * 0.007))
  }
}

function hub(field: Field) {
  const { ctx, w, h, time, ink } = field
  ctx.translate(w * 0.48, h / 2)
  const r = Math.min(w * 0.222, h * 0.45)
  ctx.strokeStyle = ink
  ctx.fillStyle = ink
  for (const factor of [0.67, 0.84, 1]) {
    ctx.globalAlpha = 0.24
    ctx.beginPath()
    ctx.arc(0, 0, r * factor, 0, turn)
    ctx.stroke()
  }
  ctx.save()
  ctx.rotate(time * 0.12)
  for (let i = 0; i < 96; i++) {
    ctx.globalAlpha = i % 8 ? 0.32 : 0.8
    ctx.fillRect(0, r * 0.87, 1.25, r * (i % 8 ? 0.035 : 0.078))
    ctx.rotate(turn / 96)
  }
  ctx.restore()
  for (const sign of [-1, 1]) {
    const angle = time * 0.72 + (sign > 0 ? 0 : Math.PI)
    ctx.globalAlpha = 0.76
    ctx.beginPath()
    ctx.arc(0, 0, r * 0.84, angle - 0.66, angle)
    ctx.stroke()
    beacon(
      field,
      Math.cos(angle) * r * 0.84,
      Math.sin(angle) * r * 0.84,
      r * 0.028
    )
    ctx.fillStyle = ink
    ctx.font = '10px ui-monospace, monospace'
    for (let i = 0; i < 20; i++) {
      const progress = (i * 0.113 + time * 0.12) % 1
      ctx.globalAlpha = 0.45 * Math.sin(progress * Math.PI)
      const y = sign * (r * (i % 2 ? 0.56 : 0.69))
      ctx.fillText(
        '10100110'[(i + Math.floor(time + progress) + sign + 1) % 8],
        w * (progress * 0.248 - 0.48),
        y
      )
    }
  }
}

function ribbon({ ctx, w, h, time, ink, highlight }: Field) {
  ctx.lineWidth = 0.9
  for (let strand = 0; strand < 23; strand++) {
    ctx.beginPath()
    ctx.globalAlpha = strand === 6 ? 0.96 : 0.18 + (0.36 * strand) / 22
    ctx.strokeStyle = strand === 6 ? highlight : ink
    for (let j = 0; j <= 60; j++) {
      const t = j / 60
      const y =
        0.69 +
        0.18 * Math.sin(6 * t + 0.55 * time + strand * 0.112) +
        0.09 * Math.cos(7 * t - 0.75 * time) +
        0.009 * strand
      ctx.lineTo(t * w, y * h)
    }
    ctx.stroke()
  }
}

// Match the hero's dissolving type with a sparse point-cloud horizon.
// Fixed column and row limits keep the footer light even on wide screens.
function horizon({ ctx, w, h, time, ink, highlight }: Field) {
  const columns = Math.min(300, Math.ceil(w / 6))
  const scan = (time * 0.115) % 1
  ctx.font = '10px ui-monospace, monospace'
  ctx.textAlign = 'center'
  for (let i = 0; i <= columns; i++) {
    const t = i / columns
    const x = t * w
    const peak = Math.exp(-(((t - scan) * 17) ** 2))
    const ridge =
      0.45 +
      0.18 * Math.sin(9 * t + time * 0.45) +
      0.095 * Math.sin(19 * t - time * 0.47)
    for (let row = 0; row < 12; row++) {
      const depth = row / 12
      const y =
        14 +
        (h - 20) *
          (ridge * (1 - depth) +
            depth +
            0.065 * Math.sin(24 * t + time * 0.8 + depth * 4))
      ctx.fillStyle = peak > 0.82 && row < 3 ? highlight : ink
      ctx.globalAlpha = (0.34 + 0.53 * peak) * (1 - depth * 0.85)
      if (row === 0 && i % 5 === 0 && i > 0 && i < columns) {
        ctx.fillText('10+/01'[(i + Math.floor(time * 1.25 + t)) % 6], x, y - 7)
      } else {
        const size = row === 0 ? 2.2 : 1.55
        ctx.fillRect(x, y, size, size)
      }
    }
  }
}

export function drawSignalField(kind: FieldKind, field: Field) {
  const { ctx, w, h } = field
  if (w <= 0 || h <= 0) return
  ctx.clearRect(0, 0, w, h)
  ctx.save()
  switch (kind) {
    case 'horizon':
      horizon(field)
      break
    case 'hub':
      hub(field)
      break
    case 'sleeves':
    case 'help':
      orbit(field, kind === 'help')
      break
    case 'credit':
      ribbon(field)
      break
    default:
      channels(field, kind)
  }
  ctx.restore()
}
