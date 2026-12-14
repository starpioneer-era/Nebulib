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
  CodeXml,
  GitBranch,
  ScrollText,
  Gauge,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { useCreativeCollections } from '@/features/examples/collections'
import { useCapabilityCatalog } from '@/features/pricing/capability-catalog'

import { CapabilityMark } from './brand-art'

import '@/styles/platform-sections.css'

export function ModelDirectory() {
  const { t } = useTranslation()
  const categories = useCapabilityCatalog()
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
        {categories.map(({ id, label }) => (
          <Link key={id} to='/pricing' search={{ category: id }}>
            <CapabilityMark category={id} />
            <h3>
              {label}
              <ArrowUpRight />
            </h3>
            <p>{usage[id]}</p>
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
            </span>
            <audio
              controls
              preload='none'
              aria-label={track.title}
              src={track.audio}
            />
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

export function GatewayTools() {
  const { t } = useTranslation()
  const tools = [
    {
      icon: CodeXml,
      title: t('Unified API'),
      body: t('Reuse the same request format when you switch models.'),
      hash: 'api-setup',
    },
    {
      icon: GitBranch,
      title: t('Multi-channel routing'),
      body: t('Route requests across providers and set fallback priorities.'),
      doc: 'guide/console/channel-management',
    },
    {
      icon: ScrollText,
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
            <path d='M40 84H190M236 84H307C356 84 334 21 382 21H436M307 84H436M307 84C356 84 334 147 382 147H436' />
            {[21, 84, 147].map((y) => (
              <circle key={y} cx='436' cy={y} r='6' fill='var(--biz-floor)' />
            ))}
            <circle cx='40' cy='84' r='5' fill='currentColor' />
          </svg>
          <strong>nebulib</strong>
        </div>
      </div>
      <div className='platform-tool-list'>
        {tools.map((item) => (
          <Link
            key={item.title}
            to={'to' in item ? item.to : '/docs'}
            hash={'hash' in item ? item.hash : undefined}
            search={'doc' in item ? { doc: item.doc } : undefined}
          >
            <item.icon />
            <div>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </div>
            <ArrowUpRight />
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
