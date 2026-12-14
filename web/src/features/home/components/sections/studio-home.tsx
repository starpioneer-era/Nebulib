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
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useCreativeCollections } from '@/features/examples/collections'
import {
  useCapabilityCatalog,
  type Category,
} from '@/features/pricing/capability-catalog'

import { CapabilityMark, NightTrain, Spectrum } from './brand-art'

function TrainClip() {
  const { t } = useTranslation()
  const [playing, setPlaying] = useState(false)
  return (
    <div className='studio-clip' data-playing={playing}>
      <NightTrain />
      <Button
        size='icon'
        variant='ghost'
        onClick={() => setPlaying(!playing)}
        aria-label={playing ? t('Pause animation') : t('Resume animation')}
      >
        {playing ? <Pause /> : <Play />}
      </Button>
    </div>
  )
}

export function MediaPreview({
  mode,
  technical = false,
}: {
  mode: Exclude<Category, 'text'>
  technical?: boolean
}) {
  const { t } = useTranslation()
  const collections = useCreativeCollections()
  const track = collections
    .find((c) => c.id === 'music')
    ?.pieces.find((p) => p.cover === 'night-train')
  const poster = collections
    .find((c) => c.id === 'poster')
    ?.pieces.find((p) => p.cover === 'night-train')
  const examples = {
    images: { label: t('Poster'), prompt: poster?.prompt },
    audio: { label: t('Music'), prompt: track?.prompt },
    video: {
      label: t('Train animation'),
      prompt: t(
        'Keep the camera still as a silver train crosses a bridge in the moonlight. Let the mountains fade into the distance.'
      ),
    },
  }
  const { label, prompt } = examples[mode]
  const metadata = {
    images: ['POST /v1/images/generations', t('Poster preview')],
    audio: ['MP3 · 00:14', t('Audio sample')],
    video: ['POST /v1/videos', t('Animation preview')],
  }[mode]
  return (
    <div className='business-preview studio-media' data-medium={mode}>
      <div className='studio-title'>
        {technical ? (
          <code>{metadata[0]}</code>
        ) : (
          <strong>{t('Night Train')}</strong>
        )}
        <span>{technical ? metadata[1] : label}</span>
      </div>
      <div className='studio-scene'>
        {mode === 'images' && (
          <img alt={t('Night Train')} src='/images/examples/night-train.svg' />
        )}
        {mode === 'audio' && track?.kind === 'music' && (
          <>
            <div className='studio-record' aria-hidden='true'>
              <img alt='' src='/images/examples/night-train.svg' />
            </div>
            <audio
              controls
              preload='metadata'
              aria-label={track.title}
              src={track.audio}
            />
          </>
        )}
        {mode === 'video' && <TrainClip />}
      </div>
      {prompt && (
        <div className='studio-prompt'>
          <p>{prompt}</p>
        </div>
      )}
      <div className='business-preview-links'>
        {technical ? (
          <Link to='/examples'>
            <Sparkles aria-hidden='true' />
            {t('Creative examples')}
          </Link>
        ) : (
          <Link to='/docs'>
            <BookOpen />
            {t('Read the docs')}
          </Link>
        )}
        {prompt && (
          <CopyButton size='sm' value={prompt} tooltip={t('Copy prompt')}>
            {t('Copy prompt')}
          </CopyButton>
        )}
      </div>
    </div>
  )
}

export function StudioHome({
  isAuthenticated,
  children,
}: {
  isAuthenticated: boolean
  children: ReactNode
}) {
  const { t } = useTranslation()
  const categories = useCapabilityCatalog()
  const pages = {
    text: [
      t('One API.'),
      t('Multiple AI models.'),
      t(
        'Switch models without changing your integration. Manage API keys, usage and costs in one place.'
      ),
    ],
    images: [
      t('From words'),
      t('to a poster.'),
      t(
        'Describe the scene, colors and type. See how they come together in a travel poster.'
      ),
    ],
    audio: [
      t('Set the mood.'),
      t('Hear it play.'),
      t(
        'Listen for the rhythm of a train pulling away, from the first beat to the last note.'
      ),
    ],
    video: [
      t('A still scene.'),
      t('Now in motion.'),
      t(
        'Set the camera angle, light and pace. Preview a night train crossing the valley.'
      ),
    ],
  }
  return (
    <Tabs
      defaultValue='text'
      className='business-intro business-product business-brand studio-home'
    >
      <div className='studio-stage'>
        <Spectrum />
        {categories.map(({ id }) => {
          const [title, accent, description] = pages[id]
          return (
            <TabsContent
              key={id}
              value={id}
              keepMounted={id === 'text'}
              className='business-hero studio-page'
            >
              <header>
                <p className='business-kicker'>
                  <Sparkles aria-hidden='true' />
                  {t('AI API gateway')}
                </p>
                <h1>
                  {title} <span>{accent}</span>
                </h1>
                <p className='business-description'>{description}</p>
                <div className='business-actions'>
                  <Button
                    role='link'
                    render={
                      <Link to={isAuthenticated ? '/keys' : '/sign-up'} />
                    }
                  >
                    {isAuthenticated
                      ? t('Manage API keys')
                      : t('Create account')}
                    <ArrowRight />
                  </Button>
                  <Button
                    role='link'
                    variant='outline'
                    render={<Link to='/pricing' search={{ category: id }} />}
                  >
                    {t('Models & pricing')}
                  </Button>
                </div>
              </header>
              {id === 'text' ? children : <MediaPreview mode={id} />}
            </TabsContent>
          )
        })}
      </div>
      <div className='studio-selector' id='marketplace'>
        <div className='studio-label'>
          <span>{t('Switch preview')}</span>
          <Link to='/examples'>
            {t('Creative examples')}
            <ArrowUpRight aria-hidden='true' />
          </Link>
        </div>
        <TabsList aria-label={t('Switch preview')} className='studio-tabs'>
          {categories.map(({ id, label }) => (
            <TabsTrigger key={id} value={id}>
              <CapabilityMark category={id} />
              <span>{label}</span>
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
    </Tabs>
  )
}
