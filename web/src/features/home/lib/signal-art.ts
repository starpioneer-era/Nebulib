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
import { lightSignalPanel } from './light-signal-panel'

const { sin, PI, min, max, floor, abs } = Math
const clamp = (x: number) => min(1, max(0, x))
const smooth = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x))
const random = (i: number) => abs(sin(i * 4321.79 + 876) * 8731.07) % 1

export const signalArt = [
  '/images/signal/wolf.webp',
  '/images/signal/summit.webp',
  '/images/signal/astronaut.webp',
]

function context(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')
  return ctx
}

export function createSignalRenderer(
  canvas: HTMLCanvasElement,
  images: HTMLImageElement[],
  lightMode: boolean
) {
  const panels = lightMode ? images.map(lightSignalPanel) : images
  const accent = lightMode ? '#135edf' : '#baff3d'
  const floorColor = lightMode ? '#fff' : '#090b09'
  const spark = lightMode ? '#0049ba' : '#ecffba'
  const ctx = context(canvas)
  const N = 720
  const grid = document.createElement('canvas')
  grid.width = grid.height = 36
  const sample = context(grid)
  sample.drawImage(images[0], 0, 0, 36, 36)
  const samples = sample.getImageData(0, 0, 36, 36).data
  function draw(index: number) {
    ctx.drawImage(panels[index], 0, 0, N, N)
  }
  function text(t: number, p: number) {
    const alphabet = 'NEBULIB01+<>#*=%'
    const center = 0.56 + 0.16 * sin(t * 1.9)
    const sweep = 1.3 * p - 0.15
    ctx.font = 'bold 18px ui-monospace,monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    for (let j = 0; j < 36; j++) {
      for (let i = 0; i < 36; i++) {
        const k = j * 36 + i
        const luminance = samples[k * 4 + 1] / 255
        const noise = random(k)
        const position = (i + 2 * sin(j * 0.35 + t * 2)) / 36
        const boundary = center + 0.095 * sin(j * 0.26 + t * 2)
        const mix = smooth((position - boundary + 0.13) * 5)
        const reveal = smooth((sweep - position + noise * 0.15) * 6)
        const intensity = max(mix, 1 - reveal)
        const x = i * 20,
          y = j * 20
        if (intensity < 0.01) continue
        ctx.globalAlpha = intensity * 0.94
        ctx.fillStyle = floorColor
        ctx.fillRect(x, y, 20.1, 20.1)
        const flicker = floor(t * 5 + noise * 12)
        const letter = alphabet[floor(random(k + flicker) * alphabet.length)]
        const highlight = abs(position - boundary) < 0.055
        ctx.globalAlpha = clamp(
          intensity *
            (luminance * 1.65 +
              (highlight ? 0.24 : 0) +
              (noise > 0.83 ? 0.19 : 0))
        )
        ctx.fillStyle = highlight ? spark : accent
        ctx.fillText(letter, x + 10, y + 11)
      }
    }
    ctx.globalAlpha = 1
  }
  // Isolate the chartreuse light so highlights only travel over lit surfaces.
  let highlight:
    | { light: HTMLCanvasElement; g: CanvasRenderingContext2D }
    | undefined
  function illuminate(t: number) {
    if (!highlight) {
      const light = document.createElement('canvas')
      light.width = light.height = N
      const g = context(light)
      g.drawImage(images[1], 0, 0, N, N)
      const frame = g.getImageData(0, 0, N, N)
      for (let i = 0; i < frame.data.length; i += 4) {
        const green = frame.data[i + 1] - frame.data[i + 2]
        frame.data[i + 3] = 255 * clamp((green - 10) / 75)
      }
      g.putImageData(frame, 0, 0)
      const overlay = document.createElement('canvas')
      overlay.width = overlay.height = N
      highlight = { light, g: context(overlay) }
    }
    const { light, g } = highlight
    g.globalCompositeOperation = 'copy'
    g.drawImage(light, 0, 0)
    g.globalCompositeOperation = 'source-in'
    const location = 360 + 260 * sin(1.67 * t)
    const gradient = g.createLinearGradient(
      location - 200,
      170,
      location + 200,
      310
    )
    gradient.addColorStop(0, 'transparent')
    gradient.addColorStop(0.5, lightMode ? '#85d6ffb3' : '#d8ff8399')
    gradient.addColorStop(1, 'transparent')
    g.fillStyle = gradient
    g.fillRect(0, 0, N, N)
    ctx.save()
    ctx.globalCompositeOperation = 'screen'
    ctx.drawImage(g.canvas, 0, 0)

    ctx.globalCompositeOperation = 'source-over'
    for (let i = 0; i < 150; i++) {
      const f = (random(i) + t * (0.03 + 0.09 * random(i + 13))) % 1
      const x = random(i + 24) * 880 - 160 + f * 188 + sin(i + t * 2) * 6
      ctx.fillStyle = lightMode ? '#4687cf' : '#f5ffec'
      ctx.globalAlpha = 0.8 * sin(PI * f) * random(i + 22)
      ctx.beginPath()
      ctx.arc(x, f * N, 0.45 + 1.7 * random(i + 10), 0, 2 * PI)
      ctx.fill()
    }
    ctx.restore()
  }
  function summit(t: number, p: number) {
    illuminate(t)
    if (p >= 1) return
    for (let j = 0; j < 8; j++) {
      for (let i = 0; i < 8; i++) {
        const phase = (7 - j) * 0.061
        const left = 1 - smooth((p - phase - random(j * 8 + i) * 0.11) * 2.4)
        ctx.fillStyle = floorColor
        ctx.fillRect(i * 90, j * 90, 90, 90 * left)
        ctx.globalAlpha = sin(PI * left) * 0.78
        ctx.fillStyle = accent
        ctx.fillRect(i * 90, j * 90 + 90 * left, 90, 3)
        ctx.globalAlpha = 1
      }
    }
  }
  function video(t: number, p: number) {
    ctx.save()
    ctx.globalCompositeOperation = lightMode ? 'multiply' : 'screen'
    const ang = 0.28
    ctx.translate(360, 360)
    ctx.rotate(ang)
    for (let i = 0; i < 88; i++) {
      const f = (random(i) + t * (0.26 + 0.55 * random(i + 5))) % 1
      const x = -440 + 900 * f,
        y = -310 + 620 * random(i + 9)
      const len = 25 + random(i + 2) * 160
      const grad = ctx.createLinearGradient(x - len, y, x, y)
      grad.addColorStop(0, 'transparent')
      grad.addColorStop(1, i % 4 === 0 ? spark : accent)
      ctx.fillStyle = grad
      ctx.globalAlpha =
        sin(f * PI) *
        (0.25 + random(i) * 0.66) *
        (1 - 0.68 * clamp(1 - abs(y) / 200))
      ctx.fillRect(x - len, y, len, 1 + random(i + 8) * 2.8)
    }
    ctx.restore()
    for (let j = 0; j < 40; j++) {
      const a = smooth((p * 1.6 - random(j) * 0.52) * 1.4)
      if (a === 1) continue
      const x = a * N
      ctx.globalAlpha = 1
      ctx.fillStyle = floorColor
      ctx.fillRect(x, j * 18, N - x, 18)
      ctx.fillStyle = accent
      ctx.globalAlpha = sin(a * PI)
      ctx.fillRect(x - 65, j * 18, 65, 18)
    }
    const sweep = (t * 0.31) % 1
    ctx.globalAlpha = 0.85
    ctx.fillStyle = accent
    for (let i = 0; i < 48; i++) {
      ctx.fillRect(119 + i * 10, 635, 2, i % 6 === 0 ? 13 : 6)
    }
    ctx.fillRect(119 + 470 * sweep, 629, 4, 25)
  }

  return (elapsed: number, from: number, to: number, staticFrame: boolean) => {
    const side = min(
      1440,
      Math.round(canvas.clientWidth * min(2, devicePixelRatio))
    )
    if (!side) return
    if (canvas.width !== side || canvas.height !== side) {
      canvas.width = canvas.height = side
    }
    ctx.setTransform(side / N, 0, 0, side / N, 0, 0)
    ctx.globalAlpha = 1
    ctx.clearRect(0, 0, N, N)
    const progress = staticFrame ? 1 : clamp(elapsed / 1120)
    draw(to)
    const effect = [text, summit, video][to]
    effect(elapsed / 1000, progress)
    if (from !== to && progress < 0.38) {
      ctx.globalAlpha = 1 - smooth(progress / 0.38)
      draw(from)
    }
  }
}
