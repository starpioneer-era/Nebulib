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
/** Silhouette guides in the renderer's 720-unit space. Keep the contrast
 * inside the photography while letting the page show through the outer ink. */
const silhouettes = [
  'M40 444 Q37 434 58 423 L146 342 Q167 326 176 284 Q191 209 264 157 L241 61 Q262 56 328 110 L365 99 Q381 3 441 48 Q498 75 518 138 Q641 179 660 299 L707 520 L591 650 L291 704 L217 574 L133 542 Q76 526 40 444Z',
  'M0 420 L84 392 L142 335 L188 323 L220 290 L251 306 L277 297 L323 267 L368 237 L414 201 L460 265 L504 302 L554 319 L619 377 L723 422 V665 H0Z',
  'M63 720 L99 617 L186 495 L228 467 L218 431 L229 406 Q154 317 174 211 Q207 16 399 18 Q529 18 574 159 L565 241 L525 326 L594 303 Q682 302 686 398 L692 512 L687 553 L709 616 L705 720Z',
]

/** Composite the blue edition once per palette change, never per animation frame. */
export function lightSignalPanel(image: HTMLImageElement, index: number) {
  const panel = document.createElement('canvas')
  panel.width = panel.height = 720
  const ctx = panel.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')
  ctx.filter = `blur(${[14, 8, 4][index]}px)`
  ctx.fill(new Path2D(silhouettes[index]))
  ctx.filter = 'none'
  const mask = ctx.getImageData(0, 0, 720, 720).data
  ctx.drawImage(image, 0, 0, 720, 720)
  const frame = ctx.getImageData(0, 0, 720, 720)
  const data = frame.data
  for (let i = 0; i < data.length; i += 4) {
    const y = Math.floor(i / 2880)
    const light = data[i + 1] / 255
    const color = Math.min(
      1,
      Math.max(0, (data[i + 1] - data[i + 2] - 7) / 140)
    )
    const x = (i / 4) % 720
    let fade = Math.min(1, Math.max(0, (700 - y) / 185))
    if (index === 1) {
      const side = Math.min(x, 720 - x)
      fade = Math.min(1, Math.max(0, (650 - y) / 218)) * Math.min(1, side / 142)
      fade = fade * fade * (3 - 2 * fade)
    }
    if (index === 2) fade = Math.min(1, (720 - y) / 116)
    const shape = mask[i + 3] / 255
    const ink = Math.min(1, shape * shape + light * 1.5) * (1 - light) * fade
    const blue = color * (1 - ink)
    data[i] = 255 - 244 * ink - 230 * blue
    data[i + 1] = 255 - 222 * ink - 145 * blue
    data[i + 2] = 255 - 183 * ink
  }
  ctx.putImageData(frame, 0, 0)
  return panel
}
