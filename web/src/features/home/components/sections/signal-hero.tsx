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
import { Link } from '@tanstack/react-router'
import { ArrowDown, ArrowRight, Pause, Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { useMediaQuery } from '@/hooks/use-media-query'

import { createSignalRenderer, signalArt } from '../../lib/signal-art'

import '@/styles/signal-hero.css'

const duration = 4250

export function SignalHero({ isAuthenticated }: { isAuthenticated: boolean }) {
  const { t } = useTranslation()
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [paused, setPaused] = useState(false)
  const [slide, setSlide] = useState(0)
  const [ready, setReady] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const progress = useRef<HTMLDivElement>(null)
  const renderer = useRef<ReturnType<typeof createSignalRenderer> | null>(null)
  const elapsed = useRef(0)
  const previous = useRef(0)
  const labels = [t('Text'), t('Image'), t('Video')]
  const titles = [t('Text.'), t('Images.'), t('Video.')]
  function select(next: number) {
    if (next === slide) return
    previous.current = slide
    elapsed.current = 0
    setSlide(next)
  }
  useEffect(() => {
    const node = canvas.current
    if (!node || reduced || typeof Image.prototype.decode !== 'function') return
    let cancelled = false
    setReady(false)
    const images = signalArt.map((src) => {
      const image = new Image()
      image.src = src
      return image
    })
    Promise.all(images.map((image) => image.decode()))
      .then(() => {
        if (cancelled) return
        renderer.current = createSignalRenderer(node, images)
        setReady(true)
      })
      .catch(() => {
        // The current static image remains available without canvas or decoding.
        if (!cancelled) setReady(false)
      })
    return () => {
      cancelled = true
      renderer.current = null
    }
  }, [reduced])

  useEffect(() => {
    const node = canvas.current
    if (!node || reduced) return
    let frame = 0
    let last = 0
    let visible = true
    const draw = () => {
      renderer.current?.(elapsed.current, previous.current, slide, paused)
      progress.current?.style.setProperty(
        '--fill',
        String(elapsed.current / duration)
      )
    }
    const tick = (now: number) => {
      if (last && now - last < 30) {
        frame = requestAnimationFrame(tick)
        return
      }
      if (last) elapsed.current += now - last
      last = now
      if (elapsed.current >= duration) {
        previous.current = slide
        elapsed.current = 0
        setSlide((slide + 1) % signalArt.length)
        return
      }
      draw()
      frame = requestAnimationFrame(tick)
    }
    function sync() {
      cancelAnimationFrame(frame)
      last = 0
      if (!paused && visible && !document.hidden) {
        frame = requestAnimationFrame(tick)
      }
    }
    const observer =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting
            sync()
          })
    observer?.observe(node)
    document.addEventListener('visibilitychange', sync)
    window.addEventListener('resize', draw)
    draw()
    sync()
    return () => {
      cancelAnimationFrame(frame)
      observer?.disconnect()
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('resize', draw)
    }
  }, [paused, ready, reduced, slide])

  return (
    <section className='signal-hero' aria-labelledby='home-title'>
      <div className='signal-copy'>
        <h1 id='home-title'>
          {t('One API.')} <span key={slide}>{titles[slide]}</span>
        </h1>
        <p>
          {t(
            'Send a prompt to different AI models. Manage keys, usage, and costs in one place.'
          )}
        </p>
        <div className='signal-actions'>
          <Button
            role='link'
            render={<Link to={isAuthenticated ? '/keys' : '/sign-up'} />}
          >
            {t('Get API key')} <ArrowRight aria-hidden />
          </Button>
          <Button variant='outline' role='link' render={<Link to='/pricing' />}>
            {t('Explore models')}
          </Button>
        </div>
      </div>
      <div className='signal-media'>
        <div className='signal-art' aria-hidden='true'>
          {(!ready || reduced) && <img src={signalArt[slide]} alt='' />}
          <canvas ref={canvas} hidden={!ready || reduced} />
        </div>
        <div
          ref={progress}
          className='signal-controls'
          role='group'
          aria-label={t('Model capabilities')}
        >
          {labels.map((name, i) => (
            <Button
              key={name}
              variant='ghost'
              aria-label={name}
              aria-pressed={slide === i}
              onClick={() => select(i)}
            >
              <span aria-hidden />
            </Button>
          ))}
          {!reduced && (
            <Button
              className='signal-pause'
              variant='ghost'
              size='icon'
              aria-label={paused ? t('Resume animation') : t('Pause animation')}
              onClick={() => setPaused((v) => !v)}
            >
              {paused ? <Play /> : <Pause />}
            </Button>
          )}
        </div>
      </div>
      <Button
        className='signal-next'
        variant='ghost'
        size='icon'
        aria-label={t('Next section')}
        onClick={(e) =>
          e.currentTarget
            .closest('.platform-opening')
            ?.nextElementSibling?.scrollIntoView({
              behavior: reduced ? 'instant' : 'smooth',
            })
        }
      >
        <ArrowDown />
      </Button>
    </section>
  )
}
