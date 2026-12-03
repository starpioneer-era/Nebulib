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
import { Download, Palette } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'

function drawNocturne(ctx: CanvasRenderingContext2D) {
  const halo = ctx.createRadialGradient(678, 475, 28, 650, 505, 585)
  halo.addColorStop(0, '#6a6842')
  halo.addColorStop(0.52, '#29443b')
  halo.addColorStop(1, '#102624')
  ctx.fillStyle = halo
  ctx.fillRect(0, 0, 1080, 1350)
  ctx.save()
  ctx.translate(628, 485)
  ctx.rotate(0.09)
  const glass = new Path2D()
  glass.moveTo(-207, -242)
  glass.bezierCurveTo(-207, -289, 207, -289, 207, -242)
  glass.lineTo(159, 272)
  glass.bezierCurveTo(152, 324, -152, 324, -159, 272)
  glass.closePath()
  const edge = ctx.createLinearGradient(-207, 0, 207, 0)
  edge.addColorStop(0, '#ece1b2')
  edge.addColorStop(0.065, '#819183')
  edge.addColorStop(0.25, '#435b50')
  edge.addColorStop(0.75, '#4d5945')
  edge.addColorStop(0.95, '#b8ac80')
  edge.addColorStop(1, '#fff0ba')
  ctx.fillStyle = edge
  ctx.fill(glass)
  ctx.save()
  ctx.clip(glass)
  const brew = ctx.createLinearGradient(-180, -90, 190, -120)
  brew.addColorStop(0, '#ce8746')
  brew.addColorStop(0.13, '#8f4524')
  brew.addColorStop(0.39, '#47281f')
  brew.addColorStop(0.7, '#42271d')
  brew.addColorStop(0.91, '#a75b26')
  brew.addColorStop(1, '#fbb250')
  ctx.fillStyle = brew
  ctx.beginPath()
  ctx.moveTo(-199, -128)
  ctx.lineTo(199, -128)
  ctx.lineTo(151, 252)
  ctx.bezierCurveTo(145, 295, -145, 295, -151, 252)
  ctx.closePath()
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(0, -128, 198, 33, 0, 0, Math.PI * 2)
  ctx.fillStyle = '#b9783e'
  ctx.fill()
  for (const [x, y, angle, size] of [
    [-104, -140, -0.21, 86],
    [88, -134, 0.19, 104],
    [-4, -103, -0.36, 112],
  ]) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    const ice = ctx.createLinearGradient(0, -size / 2, 0, size / 2)
    ice.addColorStop(0, '#f0deb3')
    ice.addColorStop(0.36, '#cfb58a')
    ice.addColorStop(1, '#92552e')
    ctx.fillStyle = ice
    ctx.beginPath()
    ctx.roundRect(-size / 2, -size / 2, size, size * 0.83, 15)
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(-size * 0.39, -size * 0.37)
    ctx.lineTo(size * 0.29, -size * 0.38)
    ctx.lineTo(size * 0.13, -size * 0.15)
    ctx.closePath()
    ctx.fillStyle = '#fff1cd'
    ctx.fill()
    ctx.restore()
  }
  ctx.strokeStyle = '#f4dda582'
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.moveTo(-188, -222)
  ctx.lineTo(-144, 230)
  ctx.stroke()
  ctx.restore()
  ctx.beginPath()
  ctx.ellipse(0, -242, 207, 34, 0, 0, Math.PI * 2)
  ctx.strokeStyle = '#efdeb4'
  ctx.lineWidth = 3
  ctx.stroke()
  ctx.restore()
}

function drawDaylight(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#f8eedb'
  ctx.fillRect(0, 0, 1080, 1350)
  const ellipse = (
    x: number,
    y: number,
    rx: number,
    ry: number,
    color: string,
    angle = 0
  ) => {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.save()
  ctx.translate(655, 800)
  ctx.rotate(0.25)
  ellipse(20, 42, 394, 323, '#d6c7a7')
  ellipse(0, 0, 392, 323, '#db8760')
  ellipse(0, 0, 354, 292, '#cd7854')
  ellipse(284, 0, 86, 54, '#fff0d4')
  ellipse(300, 0, 44, 25, '#cd7854')
  ellipse(0, 0, 271, 233, '#fff0d4')
  ellipse(0, 0, 242, 205, '#844629')
  ellipse(-3, 4, 225, 191, '#38251e')
  for (const [x, y, a] of [
    [-90, -46, -0.2],
    [56, 58, 0.24],
    [73, -79, 0.34],
  ]) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(a)
    ctx.fillStyle = '#ab714b'
    ctx.beginPath()
    ctx.roundRect(-54, -41, 108, 82, 19)
    ctx.fill()
    ctx.strokeStyle = '#d39a6d'
    ctx.lineWidth = 5
    ctx.stroke()
    ctx.restore()
  }
  ctx.restore()
}

function drawPoster(
  canvas: HTMLCanvasElement,
  dark: boolean,
  title: string,
  detail: string
) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const ink = dark ? '#f9e9c8' : '#312c24'
  if (dark) drawNocturne(ctx)
  else drawDaylight(ctx)
  ctx.fillStyle = ink
  ctx.font = '600 28px monospace'
  ctx.fillText('nebulib  /  COFFEE', 68, 92)
  ctx.fillRect(68, 118, 944, 2)
  const fit = (value: string, size: number, y: number, weight: number) => {
    ctx.font = `${weight} ${size}px system-ui, sans-serif`
    const width = ctx.measureText(value).width
    if (width > 940) {
      ctx.font = `${weight} ${(size * 940) / width}px system-ui, sans-serif`
    }
    ctx.fillText(value, 68, y)
  }
  fit(title, 118, dark ? 1010 : 320, 750)
  fit(detail, 52, dark ? 1115 : 412, 500)
  ctx.fillRect(68, 1240, 944, 2)
  ctx.font = '30px monospace'
  ctx.fillText(
    dark ? 'COLD BREW   /   NOCTURNE' : 'COLD BREW   /   DAYLIGHT',
    68,
    1300
  )
}

export function PosterStudio() {
  const { t } = useTranslation()
  const [dark, setDark] = useState(true)
  const [name, setName] = useState<string>()
  const [tagline, setTagline] = useState<string>()
  const [open, setOpen] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const title = name ?? t('Osmanthus cold brew')
  const detail = tagline ?? t('Weekends only')
  const paint = useCallback(
    (node: HTMLCanvasElement | null) => {
      canvas.current = node
      if (node) drawPoster(node, dark, title, detail)
    },
    [dark, title, detail]
  )
  function download() {
    if (!canvas.current) return
    const link = document.createElement('a')
    link.href = canvas.current.toDataURL('image/png')
    link.download = dark ? 'nebulib-nocturne.png' : 'nebulib-daylight.png'
    link.click()
  }
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <Palette />
        {t('Use this layout')}
      </DialogTrigger>
      <DialogContent className='sm:max-w-3xl'>
        <DialogTitle>{t('Coffee poster studio')}</DialogTitle>
        <div className='grid min-w-0 items-start gap-5 sm:grid-cols-[1fr_1.15fr]'>
          <div className='grid gap-4 py-2'>
            <fieldset className='flex flex-wrap gap-2'>
              <legend className='mb-2 font-medium'>{t('Layout')}</legend>
              <Button
                variant={dark ? 'outline' : 'default'}
                aria-pressed={!dark}
                onClick={() => setDark(false)}
              >
                {t('Daylight')}
              </Button>
              <Button
                variant={dark ? 'default' : 'outline'}
                aria-pressed={dark}
                onClick={() => setDark(true)}
              >
                {t('Nocturne')}
              </Button>
            </fieldset>
            <label className='grid gap-2'>
              {t('Product name')}
              <Input
                value={title}
                maxLength={48}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label className='grid gap-2'>
              {t('Tagline')}
              <Input
                value={detail}
                maxLength={64}
                onChange={(e) => setTagline(e.target.value)}
              />
            </label>
            <Button onClick={download} disabled={!title.trim()}>
              <Download />
              {t('Download PNG')}
            </Button>
          </div>
          <canvas
            ref={paint}
            width={1080}
            height={1350}
            role='img'
            aria-label={[title, detail].join(' · ')}
            className='mx-auto block h-auto w-full max-w-96 rounded-md shadow-md'
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}
