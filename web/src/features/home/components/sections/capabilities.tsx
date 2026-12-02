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
import {
  ArrowUpRight,
  AudioLines,
  Code2,
  Pause,
  Play,
  Video,
} from 'lucide-react'
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useSiteStyle } from '@/context/site-style-provider'
import { useCapabilityCatalog } from '@/features/pricing/capability-catalog'
import { useMediaQuery } from '@/hooks/use-media-query'
import { cn } from '@/lib/utils'

export function Capabilities() {
  const { t } = useTranslation()
  const { style } = useSiteStyle()
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [motionPaused, setMotionPaused] = useState(false)
  const motionId = useId()
  const capabilities = useCapabilityCatalog()

  return (
    <section
      id='capabilities'
      className={cn(
        'landing-section',
        style === 'professional' && 'model-showcase-section'
      )}
      aria-labelledby='capabilities-title'
    >
      <div
        className={cn(
          'landing-shell',
          style === 'professional' && 'model-showcase'
        )}
      >
        <div className='section-heading'>
          <div>
            <p className='section-kicker'>{t('Model capabilities')}</p>
            <h2 id='capabilities-title'>
              {t('Text, images, audio, and video')}
            </h2>
          </div>
          <p>
            {t(
              'Use these capabilities in your application through the models configured on this platform.'
            )}
          </p>
        </div>
        <Tabs
          defaultValue='text'
          orientation='horizontal'
          className='capability-tabs'
        >
          <TabsList
            aria-label={t('Model capabilities')}
            aria-orientation='horizontal'
            className='capability-tab-list'
          >
            {capabilities.map((item) => (
              <TabsTrigger key={item.id} value={item.id}>
                <item.icon aria-hidden='true' />
                {item.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {capabilities.map((item) => (
            <TabsContent
              key={item.id}
              value={item.id}
              className='capability-panel'
            >
              <div className='capability-copy'>
                <Badge variant='outline'>{item.label}</Badge>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <Button
                  variant='outline'
                  className='landing-button'
                  render={<Link to='/pricing' />}
                >
                  {t('Models & pricing')}
                  <ArrowUpRight aria-hidden='true' />
                </Button>
                {style !== 'professional' && (
                  <p className='capability-note'>
                    {t(
                      'Models shown are examples. Availability depends on configured channels.'
                    )}
                  </p>
                )}
              </div>
              <div className='capability-visual' data-capability={item.id}>
                {style !== 'professional' && (
                  <span className='visual-caption mono-label'>
                    {t('Example')} / {item.label}
                  </span>
                )}
                {style === 'professional' && (
                  <>
                    <div
                      id={`${motionId}-${item.id}`}
                      className='capability-sculpture'
                      data-motion={
                        motionPaused || reducedMotion ? 'paused' : 'running'
                      }
                    >
                      <img
                        className='capability-artwork'
                        src={`/images/capability-${item.id}-v1.png`}
                        alt=''
                        width={1254}
                        height={1254}
                        loading='lazy'
                        decoding='async'
                      />
                    </div>
                    {!reducedMotion && (
                      <Button
                        type='button'
                        size='sm'
                        variant='ghost'
                        className='capability-motion-toggle'
                        aria-controls={`${motionId}-${item.id}`}
                        onClick={() => setMotionPaused((value) => !value)}
                      >
                        {motionPaused ? (
                          <Play aria-hidden='true' />
                        ) : (
                          <Pause aria-hidden='true' />
                        )}
                        {motionPaused
                          ? t('Resume animation')
                          : t('Pause animation')}
                      </Button>
                    )}
                  </>
                )}
                {style !== 'professional' && item.id === 'text' && (
                  <div className='text-visual' aria-hidden='true'>
                    <div className='text-prompt'>
                      <Code2 />
                      Hello, AI.
                    </div>
                    <div className='text-answer'>
                      <span>new-api / response</span>
                      <strong>
                        Hello, world<span className='terminal-cursor'>_</span>
                      </strong>
                      <div className='answer-line' />
                      <div className='answer-line shorter' />
                      <div className='code-tags'>
                        <span>JSON</span>
                        <span>STREAM</span>
                        <span>API</span>
                      </div>
                    </div>
                  </div>
                )}
                {style !== 'professional' && item.id === 'images' && (
                  <div className='image-visual' aria-hidden='true'>
                    <div className='art-sun' />
                    <div className='art-horizon' />
                    <div className='art-orb' />
                    <span>01 — IMAGINE</span>
                  </div>
                )}
                {style !== 'professional' && item.id === 'audio' && (
                  <div className='audio-visual' aria-hidden='true'>
                    <div className='audio-orbit'>
                      <AudioLines />
                    </div>
                    <div className='waveform'>
                      {[
                        18, 32, 54, 80, 48, 96, 64, 38, 72, 104, 60, 84, 44, 28,
                        56, 76, 40, 20,
                      ].map((height) => (
                        <i key={height} style={{ height }} />
                      ))}
                    </div>
                    <span>VOICE → TEXT → VOICE</span>
                  </div>
                )}
                {style !== 'professional' && item.id === 'video' && (
                  <div className='video-visual' aria-hidden='true'>
                    <div className='video-frame frame-back' />
                    <div className='video-frame frame-main'>
                      <div className='video-landscape' />
                      <Video />
                    </div>
                    <div className='video-timeline'>
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  )
}
