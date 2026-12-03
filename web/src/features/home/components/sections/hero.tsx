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
  ArrowUpRight,
  Braces,
  Cpu,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react'
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useSiteStyle } from '@/context/site-style-provider'
import { useMediaQuery } from '@/hooks/use-media-query'

import { ProfessionalHero } from './professional-hero'

interface HeroProps {
  className?: string
  isAuthenticated?: boolean
}

export function Hero(props: HeroProps) {
  const { style } = useSiteStyle()
  if (style === 'professional') {
    return <ProfessionalHero isAuthenticated={props.isAuthenticated} />
  }
  return <IllustratedHero {...props} />
}

function IllustratedHero(props: HeroProps) {
  const { t } = useTranslation()
  const { style } = useSiteStyle()
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [animationPaused, setAnimationPaused] = useState(false)
  const routingId = useId()

  return (
    <section className='landing-hero' aria-labelledby='home-title'>
      <div className='landing-shell'>
        <div className='hero-layout'>
          <div className='hero-copy'>
            <Badge variant='outline' className='hero-eyebrow'>
              <Sparkles aria-hidden='true' /> {t('AI API gateway')}
            </Badge>
            <h1 id='home-title' className='landing-headline'>
              <span>{t('One API.')}</span>
              <span className='headline-accent'>
                {t('Multiple AI models.')}
              </span>
            </h1>
            <p className='hero-description'>
              {t(
                'Connect to different models through one API. Manage keys, usage, and costs in one place.'
              )}
            </p>
            <CreativeExamplesLink />
            <div className='landing-actions'>
              <div className='grid justify-items-start gap-1'>
                <Button
                  aria-describedby='home-account-hint'
                  size='lg'
                  className='landing-button'
                  render={
                    <Link
                      to={props.isAuthenticated ? '/dashboard' : '/sign-up'}
                    />
                  }
                >
                  {props.isAuthenticated
                    ? t('Open console')
                    : t('Create account')}
                  <ArrowUpRight aria-hidden='true' />
                </Button>
                <span
                  id='home-account-hint'
                  className='text-muted-foreground text-xs'
                >
                  {props.isAuthenticated
                    ? t('Manage keys and usage')
                    : t('Register to get an API key')}
                </span>
              </div>
              <div className='grid justify-items-start gap-1'>
                <Button
                  aria-describedby='home-models-hint'
                  variant='outline'
                  size='lg'
                  className='landing-button'
                  render={<Link to='/pricing' />}
                >
                  {t('Models & pricing')}
                </Button>
                <span
                  id='home-models-hint'
                  className='text-muted-foreground text-xs'
                >
                  {t('Compare models and prices')}
                </span>
              </div>
              <div className='grid justify-items-start gap-1'>
                <Button
                  aria-describedby='home-docs-hint'
                  variant='outline'
                  size='lg'
                  className='landing-button'
                  render={<Link to='/docs' />}
                >
                  {t('Read the docs')} <ArrowRight aria-hidden='true' />
                </Button>
                <span
                  id='home-docs-hint'
                  className='text-muted-foreground text-xs'
                >
                  {t('Follow the API setup guide')}
                </span>
              </div>
            </div>
            <div className='hero-meta'>
              <span>
                <span className='meta-dot' aria-hidden='true' />
                {t('Open Source')}
              </span>
              <span>{t('Multi-protocol Compatible')}</span>
            </div>
          </div>
          <figure
            className='routing-figure'
            aria-label={t('Routing illustration')}
          >
            <div
              id={routingId}
              className='routing-stage'
              data-motion={
                animationPaused || prefersReducedMotion ? 'paused' : 'running'
              }
            >
              <div className='routing-orbit orbit-outer' aria-hidden='true' />
              <div className='routing-orbit orbit-inner' aria-hidden='true' />
              <svg
                className='routing-lines'
                viewBox='0 0 540 420'
                fill='none'
                aria-hidden='true'
              >
                <path d='M72 210H242 M290 210H335Q355 210 355 190V65Q355 48 380 48H425 M290 210H335Q355 210 355 190V158H425 M290 210H335Q355 210 355 230V270H425 M290 210H335Q355 210 355 230V352Q355 370 380 370H425' />
                <path
                  className='routing-pulse'
                  d='M72 210H335Q355 210 355 190V158H425'
                />
                <path
                  className='routing-pulse pulse-secondary'
                  d='M290 210H335Q355 210 355 230V352Q355 370 380 370H425'
                />
              </svg>
              <div className='routing-app'>
                <Braces aria-hidden='true' />
                <span>{t('Your application')}</span>
              </div>
              <div className='routing-core'>
                <Cpu aria-hidden='true' />
                <strong>New API</strong>
                <span>GATEWAY</span>
              </div>
              <div className='routing-provider provider-openai'>
                <span className='provider-symbol' aria-hidden='true'>
                  ◎
                </span>
                OpenAI
              </div>
              <div className='routing-provider provider-claude'>
                <span className='provider-symbol' aria-hidden='true'>
                  ✳
                </span>
                Claude
              </div>
              <div className='routing-provider provider-gemini'>
                <span className='provider-symbol' aria-hidden='true'>
                  ✧
                </span>
                Gemini
              </div>
              <div className='routing-provider provider-deepseek'>
                <span className='provider-symbol' aria-hidden='true'>
                  ≈
                </span>
                DeepSeek
              </div>
            </div>
            <figcaption>
              <span className='mono-label'>{t('Routing illustration')}</span>
              <p>
                {t(
                  'Models shown are examples. Availability depends on configured channels.'
                )}
              </p>
              {style !== 'console' && !prefersReducedMotion && (
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  className='routing-motion-toggle'
                  aria-controls={routingId}
                  onClick={() => setAnimationPaused((paused) => !paused)}
                >
                  {animationPaused ? (
                    <Play aria-hidden='true' />
                  ) : (
                    <Pause aria-hidden='true' />
                  )}
                  {animationPaused
                    ? t('Resume animation')
                    : t('Pause animation')}
                </Button>
              )}
            </figcaption>
          </figure>
        </div>
        <div className='hero-bottom'>
          <span className='mono-label'>NEW API / OPEN SOURCE</span>
        </div>
      </div>
    </section>
  )
}
