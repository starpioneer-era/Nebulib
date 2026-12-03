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
import { CreativeExamplesLink } from './creative-examples-link'
import { Link } from '@tanstack/react-router'
import {
  ArrowRight,
  BookOpen,
  Layers,
  Pause,
  Play,
  Terminal,
} from 'lucide-react'
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { DEFAULT_SYSTEM_NAME } from '@/lib/constants'
import { Button } from '@/components/ui/button'
import { useMediaQuery } from '@/hooks/use-media-query'

const sceneConduits = [
  'M 716 533 L 651 533 C 549 533 512 480 422 480 L 342 480',
  'M 951 533 L 1017 533 C 1113 533 1150 480 1245 480 L 1327 480',
  'M 761 625 C 743 671 719 688 682 714 C 653 737 638 754 623 767 C 594 793 548 799 502 799',
  'M 910 625 C 930 671 950 688 990 714 C 1019 737 1030 754 1045 767 C 1074 793 1124 799 1170 799',
]

export function ProfessionalHero(props: { isAuthenticated?: boolean }) {
  const { t } = useTranslation()
  const sceneId = useId()
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [paused, setPaused] = useState(false)
  const startLabel = props.isAuthenticated
    ? t('Open console')
    : t('Create account')

  return (
    <section className='gateway-scene-hero' aria-labelledby='home-title'>
      <div className='landing-shell gateway-scene-shell'>
        <header className='gateway-scene-copy'>
          <p className='gateway-scene-eyebrow'>
            {DEFAULT_SYSTEM_NAME} <span>{t('AI API gateway')}</span>
          </p>
          <h1 id='home-title' className='gateway-scene-title'>
            <span>{t('One API.')}</span>
            <span>{t('Multiple AI models.')}</span>
          </h1>
          <p className='gateway-scene-description'>
            {t(
              'Connect to different models through one API. Manage keys, usage, and costs in one place.'
            )}
          </p>
          <div className='gateway-first-visit'>
            <span>{t('Where would you like to start?')}</span>
            <CreativeExamplesLink />
            <Link to='/playground'>{t('Chat with AI')}</Link>
            <Link to='/docs'>{t('See how to use the API')}</Link>
          </div>
        </header>

        <figure
          className='gateway-scene-figure'
          aria-label={t('Routing illustration')}
        >
          <div
            id={sceneId}
            className='gateway-scene-stage'
            data-motion={paused || reducedMotion ? 'paused' : 'running'}
          >
            <picture className='gateway-scene-backdrop'>
              <source
                type='image/avif'
                srcSet='/images/gateway-scene-v2-768.avif 768w, /images/gateway-scene-v2-1280.avif 1280w, /images/gateway-scene-v2-1672.avif 1672w'
                sizes='(max-width: 767px) 100vw, (max-width: 1376px) calc(100vw - 96px), 1280px'
              />
              <source
                type='image/webp'
                srcSet='/images/gateway-scene-v2-768.webp 768w, /images/gateway-scene-v2-1280.webp 1280w, /images/gateway-scene-v2-1672.webp 1672w'
                sizes='(max-width: 767px) 100vw, (max-width: 1376px) calc(100vw - 96px), 1280px'
              />
              <img
                src='/images/gateway-scene-v2-1280.webp'
                width='1672'
                height='941'
                alt=''
                loading='eager'
                fetchPriority='high'
                decoding='async'
              />
            </picture>
            <div className='gateway-scene-aura' aria-hidden='true' />
            <svg
              className='gateway-scene-conduits'
              viewBox='0 0 1672 941'
              aria-hidden='true'
              focusable='false'
            >
              {sceneConduits.map((path, index) => (
                <g key={path}>
                  {index >= 2 && (
                    <path className='scene-conduit-sleeve' d={path} />
                  )}
                  <path className='scene-conduit-track' d={path} />
                  <path
                    className='scene-conduit-flow'
                    d={path}
                    pathLength='100'
                  />
                </g>
              ))}
            </svg>

            <Button
              className='scene-node scene-node-start'
              role='link'
              variant='ghost'
              aria-label={startLabel}
              aria-describedby={`${sceneId}-hint-0`}
              render={
                <Link to={props.isAuthenticated ? '/dashboard' : '/sign-up'} />
              }
            >
              <ArrowRight aria-hidden='true' />

              <span className='scene-node-copy'>
                <span className='scene-node-label'>{startLabel}</span>
                <span className='scene-node-hint' id={`${sceneId}-hint-0`}>
                  {props.isAuthenticated
                    ? t('Manage keys and usage')
                    : t('Register to get an API key')}
                </span>
              </span>
            </Button>

            <Button
              className='scene-node scene-node-models'
              role='link'
              variant='ghost'
              aria-label={t('Models & pricing')}
              aria-describedby={`${sceneId}-hint-1`}
              render={<Link to='/pricing' />}
            >
              <Layers aria-hidden='true' />{' '}
              <span className='scene-node-copy'>
                <span className='scene-node-label'>
                  {t('Models & pricing')}
                </span>
                <span className='scene-node-hint' id={`${sceneId}-hint-1`}>
                  {t('Compare models and prices')}
                </span>
              </span>
            </Button>

            <Button
              className='scene-node scene-node-docs'
              role='link'
              variant='ghost'
              aria-label={t('Read the docs')}
              aria-describedby={`${sceneId}-hint-2`}
              render={<Link to='/docs' />}
            >
              <BookOpen aria-hidden='true' />

              <span className='scene-node-copy'>
                <span className='scene-node-label'>{t('Read the docs')}</span>
                <span className='scene-node-hint' id={`${sceneId}-hint-2`}>
                  {t('Follow the API setup guide')}
                </span>
              </span>
            </Button>

            <Button
              className='scene-node scene-node-playground'
              role='link'
              variant='ghost'
              aria-label={t('Playground')}
              aria-describedby={`${sceneId}-hint-3`}
              render={<Link to='/playground' />}
            >
              <Terminal aria-hidden='true' />

              <span className='scene-node-copy'>
                <span className='scene-node-label'>{t('Playground')}</span>
                <span className='scene-node-hint' id={`${sceneId}-hint-3`}>
                  {t('Try a model in your browser')}
                </span>
              </span>
            </Button>
          </div>
          <figcaption className='gateway-scene-caption'>
            <div className='gateway-scene-meta'>
              <span>{t('Open Source')}</span>
              <span>{t('Multi-protocol Compatible')}</span>
            </div>
            {!reducedMotion && (
              <Button
                type='button'
                size='sm'
                variant='ghost'
                aria-controls={sceneId}
                onClick={() => setPaused((value) => !value)}
              >
                {paused ? (
                  <Play aria-hidden='true' />
                ) : (
                  <Pause aria-hidden='true' />
                )}
                {paused ? t('Resume animation') : t('Pause animation')}
              </Button>
            )}
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
