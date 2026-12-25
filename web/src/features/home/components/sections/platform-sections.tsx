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
  KeyRound,
  ReceiptText,
  ChartSpline,
  Columns2,
  Headphones,
  ChevronLeft,
  ChevronRight,
  GitBranch,
  Gauge,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { Button } from '@/components/ui/button'
import {
  posterColors,
  useCreativeCollections,
} from '@/features/examples/collections'
import { SamplePlayer } from '@/features/examples/sample-player'
import {
  matchesCategory,
  useCapabilityCatalog,
} from '@/features/pricing/capability-catalog'
import type { PricingModel } from '@/features/pricing/types'

import { GallerySleeves } from './gallery-sleeves'
import { ModelIllustration } from './ModelIllustration'
import { WalletExample } from './platform-costs'
import { SignalField } from './signal-field'

import '@/styles/platform-sections.css'

export function ModelDirectory({
  models,
  children,
}: {
  models: PricingModel[]
  children?: ReactNode
}) {
  const { t } = useTranslation()
  const categories = useCapabilityCatalog().map((category) => ({
    ...category,
    count: models.filter((model) => matchesCategory(model, category.id)).length,
  }))
  const usage = {
    text: t('Summarize documents, write code and answer questions.'),
    images: t('Create a poster from a brief or edit an existing image.'),
    audio: t('Transcribe a recording or turn a script into speech.'),
    video: t('Turn a scene description into a short clip.'),
  }
  return (
    <section
      id='marketplace'
      className='platform-directory'
      aria-labelledby='directory-title'
    >
      <div className='platform-heading'>
        <div>
          <p className='platform-label'>
            <svg
              className='directory-mark'
              viewBox='0 0 28 28'
              aria-hidden='true'
              fill='currentColor'
            >
              <path d='M14 2 26 8 14 14 2 8Z' />
              <path d='m2 11 11 5.5V26L2 20.5z' opacity='.62' />
              <path d='m15 16.5 11-5.5v9.5L15 26z' />
              <path d='m17 14 9-4.5v4L17 18Z' fill='var(--biz-warm)' />
            </svg>
            {t('Model marketplace')}
          </p>
          <h2 id='directory-title'>{t('Find a model for your task')}</h2>
        </div>
        <div className='flex flex-wrap items-center gap-x-6 gap-y-1'>
          <Link className='platform-inline' to='/pricing' hash='compare'>
            <Columns2 aria-hidden='true' />
            {t('Compare models & costs')}
          </Link>
          <Link className='platform-inline' to='/rankings'>
            {t('Model rankings')}
            <ArrowRight />
          </Link>
        </div>
      </div>
      <div className='platform-categories'>
        {categories.map(({ id, label, count }) => (
          <Link key={id} to='/pricing' search={{ category: id }}>
            <span className='model-visual'>
              <SignalField kind={id} />
              <ModelIllustration category={id} />
            </span>
            <h3>{label}</h3>
            <p>{usage[id]}</p>
            <span className='model-action'>
              {count === 0 && t('View models and pricing')}
              {count > 0 &&
                (count === 1 ? t('1 model') : t('{{count}} models', { count }))}
              <ArrowUpRight aria-hidden='true' />
            </span>
          </Link>
        ))}
      </div>
      {children}
    </section>
  )
}

const galleryCovers = ['tide-table', 'night-train', 'after-hours'] as const

export function CreativeGallery() {
  const { t } = useTranslation()
  const [playing, setPlaying] = useState(false)
  const [selected, setSelected] = useState(1)
  const works = useCreativeCollections().flatMap(({ pieces }) => pieces)
  const samples = galleryCovers.map(
    (cover) =>
      works.find((piece) => piece.cover === cover && piece.kind === 'music') ??
      works.find((piece) => piece.cover === cover && piece.kind === 'poster')
  )
  const sample = samples[selected]
  if (!sample) return null
  const next = (selected + 1) % samples.length
  const previous = (selected + samples.length - 1) % samples.length

  function selectSample(index: number) {
    if (index === selected) return
    setPlaying(false)
    setSelected(index)
  }

  return (
    <section
      aria-labelledby='gallery-title'
      className='platform-gallery'
      data-playing={playing}
      data-cover={sample.cover}
    >
      <div
        className='gallery-art'
        role='group'
        aria-label={t('Choose a piece')}
      >
        <GallerySleeves
          onStep={(step) => selectSample(step === 1 ? next : previous)}
        >
          {samples.map((piece, index) => {
            if (!piece) return null
            // Move the covers, keeping the buttons mounted and keyboard focus intact.
            const offset = (index - selected + samples.length) % samples.length
            const position = ['center', 'right', 'left'][offset]
            return (
              <Button
                key={piece.cover}
                type='button'
                variant='ghost'
                className='gallery-cover'
                data-position={position}
                aria-label={piece.title}
                aria-pressed={index === selected}
                aria-description={index === selected ? t('Next') : undefined}
                onClick={() => selectSample(index === selected ? next : index)}
              >
                <img
                  loading='lazy'
                  alt=''
                  draggable={false}
                  src={`/images/examples/${piece.cover}.svg`}
                />
              </Button>
            )
          })}
        </GallerySleeves>

        <div className='gallery-controls'>
          <Button
            type='button'
            variant='outline'
            size='icon-lg'
            aria-label={t('Previous')}
            onClick={() => selectSample(previous)}
          >
            <ChevronLeft aria-hidden='true' />
          </Button>
          {samples.map(
            (piece, index) =>
              piece && (
                <Button
                  type='button'
                  key={piece.cover}
                  variant='ghost'
                  size='icon'
                  className='gallery-dot'
                  aria-current={index === selected}
                  aria-label={`${t('Choose a piece')} · ${piece.title}`}
                  onClick={() => selectSample(index)}
                />
              )
          )}
          <Button
            type='button'
            variant='outline'
            size='icon-lg'
            aria-label={t('Next')}
            onClick={() => selectSample(next)}
          >
            <ChevronRight aria-hidden='true' />
          </Button>
        </div>
      </div>
      <div className='gallery-description'>
        <p className='platform-label'>
          <Headphones />
          {t('Creative examples')}
        </p>
        <h2 id='gallery-title'>{t('See the prompt behind the work')}</h2>
        <p>
          {t(
            'Browse posters, listen to music and read short fiction. Copy a prompt and adapt it to your own idea.'
          )}
        </p>
        <div className='gallery-track'>
          <span aria-live='polite' aria-atomic='true'>
            {sample.kind === 'music' ? t('Audio sample') : t('Poster')} ·{' '}
            {sample.title}
          </span>
          {sample.kind === 'music' ? (
            <SamplePlayer
              key={sample.cover}
              piece={sample}
              label={`${t('Audio sample')} · ${sample.title}`}
              playing={playing}
              onPlayingChange={setPlaying}
            />
          ) : (
            <div className='gallery-inks' role='group' aria-label={t('Color')}>
              {posterColors[sample.cover].map((color) => (
                <CopyButton
                  key={color}
                  value={color}
                  variant='ghost'
                  size='sm'
                  aria-label={color}
                  tooltip={t('Copy to clipboard')}
                >
                  <span aria-hidden='true' style={{ backgroundColor: color }} />
                  {color}
                </CopyButton>
              ))}
            </div>
          )}
          <div className='track-prompt'>
            {/* Reserve the tallest translated prompt so a selection never moves the controls. */}
            <div className='gallery-prompts'>
              {samples.map(
                (piece, index) =>
                  piece && (
                    <p key={piece.cover} aria-hidden={selected !== index}>
                      {piece.prompt}
                    </p>
                  )
              )}
            </div>
            <CopyButton
              value={sample.prompt}
              size='sm'
              variant='outline'
              aria-label={t('Copy prompt')}
            >
              {t('Copy prompt')}
            </CopyButton>
          </div>
        </div>
        <Link
          to='/examples'
          search={{ tab: sample.kind, cover: sample.cover }}
          className='platform-inline'
        >
          {t('View this example')}
          <ArrowRight />
        </Link>
      </div>
    </section>
  )
}

const gatewayMarks = {
  api: (
    <>
      <rect
        x='4.5'
        y='5.5'
        width='24'
        height='21'
        rx='4'
        fill='currentColor'
        fillOpacity='.12'
        stroke='none'
      />
      <rect
        x='2.5'
        y='3.5'
        width='24'
        height='21'
        rx='4'
        fill='var(--biz-floor)'
      />
      <path d='M3 9.5h23' opacity='.42' />
      <path d='M6.5 6.5h.1m3 0h.1' />
      <path d='m10 14-3 3 3 3m9-6 3 3-3 3m-3.5-7-2 8' />
    </>
  ),
  routing: (
    <>
      <path d='M7 15h3c6 0 4-9 10-9h3M10 15c6 0 4 9 10 9h3' />
      <path d='M10 15h13' strokeDasharray='1 3' opacity='.55' />
      <rect x='2' y='11.5' width='7' height='7' rx='2.2' fill='currentColor' />
      <circle cx='24' cy='6' r='3' fill='var(--biz-floor)' />
      <circle
        cx='24'
        cy='15'
        r='2'
        fill='currentColor'
        stroke='none'
        opacity='.52'
      />
      <circle cx='24' cy='24' r='3' fill='var(--biz-floor)' />
    </>
  ),
  logs: (
    <>
      <rect
        x='7.5'
        y='5'
        width='19'
        height='23'
        rx='3.5'
        stroke='none'
        fill='currentColor'
        fillOpacity='.14'
      />
      <rect
        x='3.5'
        y='2'
        width='19'
        height='23'
        rx='3.5'
        fill='var(--biz-floor)'
      />
      <path d='M8 7.5h10M8 12h6M8 16.5h3' opacity='.7' />
      <circle cx='21.5' cy='20.5' r='6.5' fill='var(--biz-floor)' />
      <path d='M21.5 17v3.5l2.5 1.5' />
    </>
  ),
}

export function GatewayTools() {
  const { t } = useTranslation()
  const tools = [
    {
      id: 'api',
      branch: 'M307 84C356 84 334 21 382 21H436',
      y: 21,
      title: t('Unified API'),
      body: t('Reuse the same request format when you switch models.'),
      to: '/docs',
      hash: 'api-setup',
    },
    {
      id: 'routing',
      branch: 'M307 84H436',
      y: 84,
      title: t('Multi-channel routing'),
      body: t('Route requests across providers and set fallback priorities.'),
      to: '/docs',
      doc: 'guide/console/channel-management',
    },
    {
      id: 'logs',
      branch: 'M307 84C356 84 334 147 382 147H436',
      y: 147,
      title: t('Request logs'),
      body: t('Trace errors and check the cost of individual requests.'),
      to: '/usage-logs',
    },
  ] as const
  return (
    <section className='platform-gateway' aria-labelledby='gateway-title'>
      <div>
        <p className='platform-label'>
          <GitBranch />
          {t('AI gateway')}
        </p>
        <h2 id='gateway-title'>{t('Route requests and trace errors')}</h2>
        <div className='gateway-diagram' aria-hidden='true'>
          <SignalField kind='hub' />
          <svg
            viewBox='0 0 460 168'
            fill='none'
            stroke='currentColor'
            strokeWidth='1.6'
          >
            <path
              d='M0 84H460M0 70H96Q120 70 134 49L147 30Q160 10 184 10H210M0 98H96Q120 98 134 119L147 138Q160 158 184 158H210'
              opacity='.17'
            />
            <path d='M40 84H190M236 84H307' />
            <path className='gateway-pulse' d='M40 84H201' pathLength='100' />
            {tools.map(({ id, branch, y }) => (
              <g key={id} data-branch={id}>
                <path d={branch} />
                <path className='gateway-pulse' d={branch} pathLength='100' />
                <circle
                  cx='436'
                  cy={y}
                  r='14'
                  fill='currentColor'
                  stroke='none'
                  opacity='var(--branch-glow)'
                />
                <circle cx='436' cy={y} r='6' fill='var(--node-fill)' />
              </g>
            ))}
            <circle
              cx='40'
              cy='84'
              r='5'
              fill='var(--biz-warm)'
              stroke='var(--biz-floor)'
            />
          </svg>
          <strong>nebulib</strong>
        </div>
      </div>
      <div className='platform-tool-list'>
        {tools.map((item) => (
          <Link
            key={item.id}
            data-tool={item.id}
            to={item.to}
            hash={'hash' in item ? item.hash : undefined}
            search={'doc' in item ? { doc: item.doc } : undefined}
          >
            <span className='gateway-mark' aria-hidden='true'>
              <svg
                viewBox='0 0 30 30'
                fill='none'
                stroke='currentColor'
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth='1.7'
              >
                {gatewayMarks[item.id]}
              </svg>
            </span>
            <div>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </div>
            <span className='platform-tool-action'>
              {item.to === '/docs' ? t('Read the docs') : t('View logs')}
              <ArrowUpRight aria-hidden='true' />
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

const usageTrend = 'M12 66L44 61 72 45 112 52 146 30 174 39 206 27 248 34 284 9'

export function AccountTools() {
  const { t } = useTranslation()
  const links = [
    {
      icon: ChartSpline,
      title: t('Usage dashboard'),
      body: t('Review request volume, model usage and costs over time.'),
      to: '/dashboard',
    },
    {
      icon: KeyRound,
      title: t('Manage API keys'),
      body: t('Create a key for each application and set its quota.'),
      to: '/keys',
    },
    {
      icon: ReceiptText,
      title: t('Request logs'),
      body: t('Check the model, usage and cost of each request.'),
      to: '/usage-logs',
    },
  ] as const
  return (
    <section className='platform-account' aria-labelledby='control-title'>
      <div className='platform-heading'>
        <div>
          <p className='platform-label'>
            <Gauge />
            {t('Console')}
          </p>
          <h2 id='control-title'>{t('Keep usage and spending in view')}</h2>
        </div>
        <svg
          className='account-trend'
          aria-hidden='true'
          viewBox='0 0 300 78'
          fill='none'
          stroke='currentColor'
          strokeLinecap='round'
        >
          <path
            d='M2 14H298M2 38H298M2 62H298'
            strokeDasharray='2 5'
            opacity='.28'
          />
          <path
            d='M12 58L44 53 72 59 112 40 146 45 174 24 206 36 248 16 284 21'
            pathLength='100'
            stroke='var(--biz-warm)'
            opacity='.9'
            strokeWidth='2'
          />
          <path
            d={`${usageTrend}V76H12Z`}
            stroke='none'
            fill='currentColor'
            opacity='.06'
          />
          <path
            d={usageTrend}
            strokeWidth='2'
            strokeLinejoin='round'
            pathLength='100'
          />
          <path className='trend-signal' pathLength='100' d={usageTrend} />
          <circle
            cx='284'
            cy='21'
            r='8'
            fill='var(--biz-warm)'
            opacity='.22'
            stroke='none'
          />
          <circle
            cx='284'
            cy='21'
            r='4'
            fill='var(--biz-warm)'
            stroke='var(--biz-floor)'
            strokeWidth='2'
          />
        </svg>
      </div>
      <WalletExample />
      <div className='platform-categories'>
        {links.map((item) => (
          <Link key={item.to} to={item.to}>
            <item.icon />
            <h3>
              {item.title}
              <ArrowUpRight />
            </h3>
            <p>{item.body}</p>
          </Link>
        ))}
      </div>
    </section>
  )
}
