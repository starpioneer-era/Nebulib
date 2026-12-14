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
  ChartNoAxesColumn,
  KeyRound,
  WalletCards,
  ChartSpline,
  Headphones,
  GitBranch,
  Gauge,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { useCreativeCollections } from '@/features/examples/collections'
import {
  matchesCategory,
  useCapabilityCatalog,
} from '@/features/pricing/capability-catalog'
import type { PricingModel } from '@/features/pricing/types'

import { CapabilityMark } from './brand-art'

import '@/styles/platform-sections.css'

const modelDetails = {
  text: (
    <path
      d='M4 9h16m6 0h38M12 17h27m6 0h12M12 25h12m6 0h45M4 33h25m6 0h18'
      strokeWidth='3.5'
    />
  ),
  images: (
    <>
      <path d='M3 35 23 16 39 30 55 10 78 32M11 39 24 27 37 39 M46 34l9-10 19 17' />
      <circle cx='37' cy='10' r='5' fill='currentColor' stroke='none' />
    </>
  ),
  audio: (
    <path
      d='M3 21v2m6-5v8m6-13v18m6-24v30m6-22v14m6-11v8m6-16v24m6-30v36m6-28v20m6-17v14m6-19v24m6-16v8m6-6v4'
      strokeWidth='3'
    />
  ),
  video: (
    <>
      <rect x='3' y='10' width='33' height='24' rx='4' />
      <rect
        x='12'
        y='7'
        width='38'
        height='30'
        rx='5'
        fill='var(--biz-floor)'
      />
      <rect
        x='24'
        y='4'
        width='48'
        height='36'
        rx='6'
        fill='var(--biz-floor)'
      />
      <path d='M44 15v14l12-7Z' fill='currentColor' stroke='none' />
    </>
  ),
}

export function ModelDirectory({ models }: { models: PricingModel[] }) {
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
            <ChartNoAxesColumn />
            {t('Model marketplace')}
          </p>
          <h2 id='directory-title'>{t('Find a model for your task')}</h2>
        </div>
        <Link className='platform-inline' to='/rankings'>
          {t('Model rankings')}
          <ArrowRight />
        </Link>
      </div>
      <div className='platform-categories'>
        {categories.map(({ id, label, count }) => (
          <Link key={id} to='/pricing' search={{ category: id }}>
            <CapabilityMark category={id} />
            <svg
              className='model-detail'
              aria-hidden='true'
              viewBox='0 0 80 44'
              fill='none'
              stroke='currentColor'
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth='2'
            >
              {modelDetails[id]}
            </svg>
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
    </section>
  )
}

export function CreativeGallery() {
  const { t } = useTranslation()
  const collections = useCreativeCollections()
  const track = collections
    .find((c) => c.id === 'music')
    ?.pieces.find((p) => p.cover === 'after-hours')
  return (
    <section aria-labelledby='gallery-title' className='platform-gallery'>
      <div className='gallery-sleeves' aria-hidden='true'>
        {['tide-table', 'night-train', 'after-hours'].map((slug) => (
          <img
            key={slug}
            loading='lazy'
            alt=''
            src={`/images/examples/${slug}.svg`}
          />
        ))}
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
        {track?.kind === 'music' && (
          <div className='gallery-track'>
            <span>
              {t('Audio sample')} · {track.title}
              <svg
                className='gallery-wave'
                viewBox='0 0 126 22'
                aria-hidden='true'
                fill='none'
                stroke='currentColor'
                strokeWidth='2'
                strokeLinecap='round'
              >
                <path d='M2 10v2m4-3v4m4-7v10m4-13v16m4-14v12m4-8v4m4-6v8m4-13v18m4-14v10m4-8v6m4-5v4m4-3v2m4-4v6m4-10v14m4-12v10m4-8v6m4-11v16m4-18v20m4-14v8m4-6v4m4-3v2m4-4v6m4-9v12m4-10v8m4-6v4m4-3v2m4-4v6m4-10v14m4-11v8m4-6v4m4-3v2' />
              </svg>
            </span>
            <audio
              controls
              preload='none'
              aria-label={track.title}
              src={track.audio}
            />
            <div className='track-prompt'>
              <p>{track.prompt}</p>
              <CopyButton
                value={track.prompt}
                size='sm'
                variant='outline'
                aria-label={t('Copy prompt')}
              >
                {t('Copy prompt')}
              </CopyButton>
            </div>
          </div>
        )}
        <Link to='/examples' className='platform-inline'>
          {t('Browse examples')}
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
            {tools.map(({ id, branch, y }) => (
              <g key={id} data-branch={id}>
                <path d={branch} />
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
            <circle cx='40' cy='84' r='5' fill='currentColor' />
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
      icon: WalletCards,
      title: t('Wallet & credits'),
      body: t('Check your balance, add funds and track each payment.'),
      to: '/wallet',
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
            opacity='.24'
            strokeWidth='2'
          />
          <path
            d='M12 66L44 61 72 45 112 52 146 30 174 39 206 27 248 34 284 9V76H12Z'
            stroke='none'
            fill='currentColor'
            opacity='.06'
          />
          <path
            d='M12 66L44 61 72 45 112 52 146 30 174 39 206 27 248 34 284 9'
            strokeWidth='2'
            strokeLinejoin='round'
          />
          <circle
            cx='284'
            cy='9'
            r='8'
            fill='currentColor'
            opacity='.12'
            stroke='none'
          />
          <circle
            cx='284'
            cy='9'
            r='3.5'
            fill='var(--biz-floor)'
            strokeWidth='2'
          />
        </svg>
      </div>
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
