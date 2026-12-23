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
import Claude from '@lobehub/icons/es/Claude/components/Mono'
import Gemini from '@lobehub/icons/es/Gemini/components/Mono'
import OpenAI from '@lobehub/icons/es/OpenAI/components/Mono'
import { Link, useLocation } from '@tanstack/react-router'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Network,
  RotateCcw,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useCapabilityCatalog } from '@/features/pricing/capability-catalog'
import { useMediaQuery } from '@/hooks/use-media-query'
import { cn } from '@/lib/utils'

import { Spectrum, NightTrain, CapabilityMark } from './brand-art'
import { BusinessArt } from './business-art'
import { PlatformHome } from './platform-home'
import { StudioHome } from './studio-home'

import '@/styles/business-home.css'
import '@/styles/brand-home.css'
import '@/styles/studio-home.css'
import '@/styles/platform-home.css'

function SampleReply({ text }: { text: string }) {
  const [length, setLength] = useState(0)
  useEffect(() => {
    const chars = [...text]
    let shown = 0
    let timer = window.setTimeout(tick, 310)
    function tick() {
      shown += 1
      setLength(chars.slice(0, shown).join('').length)
      if (shown < chars.length) {
        timer = window.setTimeout(tick, Math.min(65, 1350 / chars.length))
      }
    }
    return () => window.clearTimeout(timer)
  }, [text])
  return (
    <p className='sample-typing'>
      <span className='sr-only'>{text}</span>
      <span aria-hidden='true'>
        {text.slice(0, length)}
        <span className='invisible'>{text.slice(length)}</span>
      </span>
    </p>
  )
}

function RequestSample({
  provider,
  model,
  response,
}: {
  provider?: string
  model: string
  response: string
}) {
  const { t } = useTranslation()
  const [replay, setReplay] = useState(0)
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const prompt = t('Write a tagline for a night train.')
  const body = `{
  "model": ${JSON.stringify(model)},
  "messages": [{
    "role": "user",
    "content": ${JSON.stringify(prompt)}
  }]
}`
  return (
    <>
      <div className='product-code'>
        <div className='product-code-bar'>
          <code>
            <strong>POST</strong> /v1/chat/completions
          </code>
          <div className='sample-tools'>
            {!reduced && (
              <Button
                size='icon'
                variant='ghost'
                aria-label={t('Replay example')}
                title={t('Replay example')}
                onClick={() => setReplay((n) => n + 1)}
              >
                <RotateCcw aria-hidden />
              </Button>
            )}
            <CopyButton
              value={body}
              aria-label={t('Copy request body')}
              tooltip={t('Copy request body')}
            />
          </div>
          {!reduced && (
            <span key={replay} className='sample-flow' aria-hidden />
          )}
        </div>
        <pre>
          <code>
            {body.split(/("(?:\\.|[^"\\])*")/g).map((token) => {
              if (!token.startsWith('"')) return token
              if (
                token === JSON.stringify(model) ||
                token === JSON.stringify(prompt)
              ) {
                return <b key={token}>{token}</b>
              }
              return (
                <span
                  key={token}
                  className={
                    token === '"user"' ? 'sample-value' : 'sample-field'
                  }
                >
                  {token}
                </span>
              )
            })}
          </code>
        </pre>
      </div>
      <div className='product-response' data-provider={provider}>
        {provider && <NightTrain />}
        <span>{t('Sample response')}</span>
        {reduced ? (
          <p>{response}</p>
        ) : (
          <SampleReply text={response} key={response + replay} />
        )}
      </div>
    </>
  )
}

function ModelPreview({
  product,
  brand,
}: {
  product: boolean
  brand: boolean
}) {
  const { t } = useTranslation()
  const samples = [
    {
      name: 'OpenAI',
      icon: OpenAI,
      model: 'gpt-4o',
      response: t('Fall asleep in one city. Wake up in another.'),
    },
    {
      name: 'Claude',
      icon: Claude,
      model: 'claude-sonnet-4-5',
      response: t('The last train out. The first light in.'),
    },
    {
      name: 'Gemini',
      icon: Gemini,
      model: 'gemini-2.5-flash',
      response: t('Let the night take you somewhere new.'),
    },
  ]
  return (
    <Tabs defaultValue='OpenAI' className='business-preview'>
      <TabsList aria-label={t('Choose your model')} variant='line'>
        {samples.map(({ name, icon: Icon }) => (
          <TabsTrigger key={name} value={name}>
            <Icon aria-hidden='true' /> {name}
          </TabsTrigger>
        ))}
      </TabsList>
      {samples.map(({ name, model, response }) => (
        <TabsContent key={name} value={name}>
          {product ? (
            <RequestSample
              model={model}
              provider={brand ? name : undefined}
              response={response}
            />
          ) : (
            <>
              <div className='business-endpoint'>
                <code>
                  <strong>POST</strong> /v1/chat/completions
                </code>
                <span>{t('Local demo')}</span>
              </div>
              <div className='business-request'>
                <code>
                  model <b>{model}</b>
                </code>
                <p>{t('Write a tagline for a night train.')}</p>
              </div>
              <div className='business-response'>
                <span>{t('Sample response')}</span>
                <p>{response}</p>
              </div>
            </>
          )}
        </TabsContent>
      ))}
      <div className='business-preview-links'>
        {product ? (
          <Link to='/docs'>
            <BookOpen /> {t('Read the docs')}
          </Link>
        ) : (
          <Link to='/examples'>{t('Creative examples')}</Link>
        )}
        <Link to='/playground'>
          {t('Try in playground')} <ArrowUpRight />
        </Link>
      </div>
    </Tabs>
  )
}

export function BusinessHome({
  isAuthenticated,
  defaultPlatform = false,
}: {
  defaultPlatform?: boolean
  isAuthenticated: boolean
}) {
  const { t } = useTranslation()
  const categories = useCapabilityCatalog()
  const view = useLocation({
    select: ({ searchStr }) => new URLSearchParams(searchStr).get('view'),
  })
  const brand = view === 'brand'
  const product = view === 'product' || brand
  const art = useLocation({
    select: ({ searchStr }) => new URLSearchParams(searchStr).get('art'),
  })
  if (defaultPlatform || view === 'platform' || view === 'switch') {
    return (
      <PlatformHome
        isAuthenticated={isAuthenticated}
        signal={defaultPlatform}
        switcher={view === 'switch'}
      >
        <ModelPreview product brand />
      </PlatformHome>
    )
  }
  if (view === 'studio') {
    return (
      <StudioHome isAuthenticated={isAuthenticated}>
        <ModelPreview product brand />
      </StudioHome>
    )
  }
  const accountPath = product ? '/keys' : '/dashboard'
  const accountLabel = product ? t('Manage API keys') : t('Open console')
  return (
    <div
      className={cn(
        'business-intro',
        product && 'business-product',
        brand && 'business-brand'
      )}
    >
      <section aria-labelledby='home-title' className='business-hero'>
        {brand ? (
          <Spectrum />
        ) : (
          (art === 'flow' || art === 'glass') && <BusinessArt variant={art} />
        )}
        <header>
          <p className='business-kicker'>
            {brand ? (
              <svg viewBox='0 0 24 24' aria-hidden='true'>
                <path d='M11 0Q12 10 22 11Q12 12 11 23Q10 12 0 11Q10 10 11 0M20 0Q20 4 24 4Q20 4 20 8Q20 4 16 4Q20 4 20 0' />
              </svg>
            ) : (
              <Network />
            )}{' '}
            {t('AI API gateway')}
          </p>
          <h1 id='home-title'>
            {t('One API.')}
            <span>{t('Multiple AI models.')}</span>
          </h1>
          <p className='business-description'>
            {product
              ? t(
                  'Switch models without changing your integration. Manage API keys, usage and costs in one place.'
                )
              : t(
                  'Use one API key across providers and track usage and costs in one place.'
                )}
          </p>
          <div className='business-actions'>
            <Button
              role='link'
              render={<Link to={isAuthenticated ? accountPath : '/sign-up'} />}
            >
              {isAuthenticated ? accountLabel : t('Create account')}{' '}
              <ArrowRight />
            </Button>
            <Button
              role='link'
              variant='outline'
              render={<Link to='/pricing' />}
            >
              {t('Models & pricing')}
            </Button>
            {!product && (
              <Link to='/docs'>
                <BookOpen /> {t('Read the docs')}
              </Link>
            )}
          </div>
        </header>
        <ModelPreview product={product} brand={brand} />
      </section>
      <section
        id='marketplace'
        aria-labelledby='marketplace-heading'
        className='business-catalog'
      >
        {product ? (
          <header className='product-catalog-head'>
            <h2 id='marketplace-heading'>
              {brand
                ? t('Model marketplace')
                : t('Choose a task, compare prices')}
            </h2>
            <Link to='/examples'>
              {t('Creative examples')} <ArrowUpRight />
            </Link>
          </header>
        ) : (
          <h2 id='marketplace-heading'>{t('Model marketplace')}</h2>
        )}
        <div>
          {categories.map(({ id, icon: Icon, label, title }) => (
            <Link key={id} to='/pricing' search={{ category: id }}>
              {brand ? (
                <CapabilityMark category={id} />
              ) : (
                <Icon aria-hidden='true' />
              )}
              <strong>{label}</strong>
              <span>{title}</span>
              <ArrowUpRight aria-hidden='true' />
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
