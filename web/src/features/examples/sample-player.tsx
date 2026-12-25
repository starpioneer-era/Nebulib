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
  LoaderCircle,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'

import type { Piece } from './collections'

import '@/styles/sample-player.css'

type Music = Extract<Piece, { kind: 'music' }>

function clock(value: number) {
  const seconds = Math.floor(value)
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

// Key the player by track so each selection starts paused with a clean timeline.
export function SamplePlayer({
  piece,
  label,
  playing,
  onPlayingChange,
}: {
  piece: Music
  label: string
  playing: boolean
  onPlayingChange: (value: boolean) => void
}) {
  const { t } = useTranslation()
  const player = useRef<HTMLAudioElement>(null)
  const seekLabel = useId()
  const gradient = useId()
  const [position, setPosition] = useState(0)
  const [duration, setDuration] = useState(piece.seconds)
  const [muted, setMuted] = useState(false)
  const [waiting, setWaiting] = useState(false)
  const [failed, setFailed] = useState(false)
  const progress = Math.min(1, position / duration)

  useEffect(() => {
    const audio = player.current
    return () => {
      if (audio && !audio.paused) audio.pause()
    }
  }, [])

  function stop() {
    setWaiting(false)
    onPlayingChange(false)
  }
  function fail() {
    stop()
    setFailed(true)
  }

  async function toggle() {
    const audio = player.current
    if (!audio) return
    if (playing || waiting) {
      audio.pause()
      stop()
      return
    }
    if (failed) {
      setFailed(false)
      setPosition(0)
      audio.load()
    }
    setWaiting(true)
    try {
      await audio.play()
    } catch (error) {
      if (
        !player.current ||
        (error instanceof DOMException && error.name === 'AbortError')
      ) {
        return
      }
      fail()
    }
  }

  let action = t('Play')
  let Icon = Play
  if (failed) {
    action = t('Retry')
    Icon = RotateCcw
  } else if (playing || waiting) {
    action = t('Pause')
    Icon = waiting ? LoaderCircle : Pause
  }

  return (
    <div className='sample-player'>
      <audio
        ref={player}
        preload='none'
        src={piece.audio}
        muted={muted}
        aria-label={label}
        onDurationChange={(event) => {
          const seconds = event.currentTarget.duration
          if (Number.isFinite(seconds) && seconds > 0) setDuration(seconds)
        }}
        onTimeUpdate={(event) => setPosition(event.currentTarget.currentTime)}
        onPlaying={() => {
          setFailed(false)
          setWaiting(false)
          onPlayingChange(true)
        }}
        onWaiting={(event) => {
          onPlayingChange(false)
          setWaiting(!event.currentTarget.paused)
        }}
        onPause={stop}
        onEnded={stop}
        onError={fail}
      />
      <Button
        type='button'
        variant='ghost'
        size='icon-lg'
        className='sample-toggle'
        aria-label={action}
        onClick={() => void toggle()}
      >
        <Icon
          aria-hidden='true'
          className={waiting ? 'motion-safe:animate-spin' : undefined}
        />
      </Button>
      {failed ? (
        <span role='status'>{t('Audio playback failed')}</span>
      ) : (
        <>
          <div className='sample-scrub'>
            <span id={seekLabel} className='sr-only'>
              {t('Playback position')}
            </span>
            <svg
              className='sample-wave'
              viewBox='0 0 288 32'
              preserveAspectRatio='none'
              aria-hidden='true'
            >
              <defs>
                <linearGradient id={gradient}>
                  <stop offset={progress} stopColor='var(--wave-progress)' />
                  <stop offset={progress} stopColor='var(--wave-rest)' />
                </linearGradient>
              </defs>
              <path
                d={piece.bars
                  .map((h, i) => `M${2 + 4 * i} ${16 - h / 2}v${h}`)
                  .join(' ')}
                fill='none'
                stroke={`url(#${gradient})`}
                strokeWidth='2.45'
                strokeLinecap='round'
              />
            </svg>
            <Slider
              thumbAlignment='center'
              aria-labelledby={seekLabel}
              min={0}
              max={duration}
              step={0.1}
              value={[Math.min(position, duration)]}
              onValueChange={(value) => {
                const time = typeof value === 'number' ? value : value[0]
                if (player.current) player.current.currentTime = time
                setPosition(time)
              }}
            />
          </div>
          <span className='sample-time'>
            <span>{clock(position)}</span>
            <span aria-hidden='true'>/</span>
            <span>{clock(duration)}</span>
          </span>
        </>
      )}
      <Button
        type='button'
        variant='ghost'
        size='icon'
        className='sample-volume'
        aria-label={muted ? t('Unmute') : t('Mute')}
        onClick={() => setMuted(!muted)}
      >
        {muted ? (
          <VolumeX aria-hidden='true' />
        ) : (
          <Volume2 aria-hidden='true' />
        )}
      </Button>
    </div>
  )
}
