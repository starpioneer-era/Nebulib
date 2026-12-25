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
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import {
  ArrowUpRight,
  BookOpen,
  Boxes,
  MessagesSquare,
  CodeXml,
  Image,
  AudioLines,
  Video,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'

import '@/styles/brand-about.css'
import { PublicLayout } from '@/components/layout'
import { RichContent } from '@/components/rich-content'
import { Skeleton } from '@/components/ui/skeleton'
import { isHttpUrl, isLikelyHtml } from '@/lib/content-format'
import { requireServerSuccess } from '@/lib/server-error-message'
import { useSystemConfigStore } from '@/stores/system-config-store'

import { getAboutContent } from './api'

const gatewayPaths = [
  'M0 110 H200',
  'M200 110 C316 110 246 26 354 26',
  'M200 110 C324 110 256 82 354 82',
  'M200 110 C324 110 256 138 354 138',
  'M200 110 C316 110 246 194 354 194',
]

function GatewayArt({ logo }: { logo: string }) {
  return (
    <div className='about-gateway' aria-hidden='true'>
      <svg viewBox='0 0 400 220' fill='none'>
        {gatewayPaths.map((path) => (
          <g key={path} stroke='currentColor' strokeLinecap='round'>
            <path d={path} strokeWidth='1.6' opacity='.44' />
            <path
              className='gateway-packet'
              d={path}
              pathLength='100'
              strokeWidth='3.5'
              strokeDasharray='6 106'
              strokeDashoffset='8'
            />
          </g>
        ))}
        <circle
          cx='200'
          cy='110'
          r='87'
          stroke='currentColor'
          strokeOpacity='.12'
          strokeDasharray='3 6'
        />
        <circle
          cx='200'
          cy='110'
          r='67'
          stroke='currentColor'
          strokeOpacity='.16'
        />
        <circle cx='96' cy='110' r='4' fill='currentColor' />
      </svg>
      <div className='about-hub'>
        <img src={logo} width={56} height={56} alt='' />
      </div>
      <div className='about-outputs'>
        <CodeXml />
        <Image />
        <AudioLines />
        <Video />
      </div>
    </div>
  )
}

function BrandAbout() {
  const { t } = useTranslation()
  const currentYear = new Date().getFullYear()

  const { systemName, logo } = useSystemConfigStore((state) => state.config)
  const links = [
    {
      to: '/pricing',
      icon: Boxes,
      title: t('Model marketplace'),
      detail: t(
        'Choose a model, review its price, and check the API details before you connect.'
      ),
    },
    {
      to: '/playground',
      icon: MessagesSquare,
      title: t('Playground'),
      detail: t('Choose a model, enter a prompt, and review the response.'),
    },
    {
      to: '/docs',
      icon: BookOpen,
      title: t('Quickstart'),
      detail: t(
        'Choose a model, create an API key, and connect your application with the code example.'
      ),
    },
  ] as const
  return (
    <div className='brand-about'>
      <section className='about-intro'>
        <div>
          <p className='about-eyebrow'>
            {t('About')} <span /> {t('AI gateway')}
          </p>
          <h1>{systemName}</h1>
          <p>
            {t(
              'Access models from different providers through one API endpoint. Manage API keys, request logs, and usage costs in the same platform.'
            )}
          </p>
        </div>
        <GatewayArt logo={logo} />
      </section>
      <nav className='about-links' aria-label={t('Quickstart')}>
        {links.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            hash={item.to === '/docs' ? 'api-setup' : undefined}
          >
            <item.icon aria-hidden='true' />
            <ArrowUpRight aria-hidden='true' />
            <strong>{item.title}</strong>
            <p>{item.detail}</p>
          </Link>
        ))}
      </nav>
      <section className='about-credits'>
        <h2>{t('Open Source')}</h2>
        <div className='space-y-2 text-sm'>
          <p>
            {t('New API Project Repository:')}{' '}
            <a
              href='https://github.com/QuantumNous/new-api'
              target='_blank'
              rel='noopener noreferrer'
              className='text-primary hover:underline'
            >
              {t('https://github.com/QuantumNous/new-api')}
            </a>
          </p>
          <p className='text-muted-foreground'>
            <a
              href='https://github.com/QuantumNous/new-api'
              target='_blank'
              rel='noopener noreferrer'
              className='text-primary hover:underline'
            >
              {t('NewAPI')}
            </a>{' '}
            © {currentYear}{' '}
            <a
              href='https://github.com/QuantumNous'
              target='_blank'
              rel='noopener noreferrer'
              className='text-primary hover:underline'
            >
              {t('QuantumNous')}
            </a>{' '}
            {t('| Based on')}{' '}
            <a
              href='https://github.com/songquanpeng/one-api'
              target='_blank'
              rel='noopener noreferrer'
              className='text-primary hover:underline'
            >
              {t('One API')}
            </a>{' '}
            © 2023{' '}
            <a
              href='https://github.com/songquanpeng'
              target='_blank'
              rel='noopener noreferrer'
              className='text-primary hover:underline'
            >
              {t('JustSong')}
            </a>
          </p>
          <p className='text-muted-foreground'>
            {t('This project must be used in compliance with the')}{' '}
            <a
              href='https://github.com/QuantumNous/new-api/blob/main/LICENSE'
              target='_blank'
              rel='noopener noreferrer'
              className='text-primary hover:underline'
            >
              {t('AGPL v3.0 License')}
            </a>
            .
          </p>
        </div>
      </section>
    </div>
  )
}

export function About() {
  const { t } = useTranslation()
  const { data, isLoading } = useQuery({
    queryKey: ['about-content'],
    queryFn: async () => requireServerSuccess(await getAboutContent()),
  })

  const rawContent = data?.data?.trim() ?? ''
  const hasContent = rawContent.length > 0
  const isUrl = hasContent && isHttpUrl(rawContent)
  const contentIsHtml = hasContent && isLikelyHtml(rawContent)

  if (isLoading) {
    return (
      <PublicLayout>
        <div className='mx-auto flex max-w-4xl flex-col gap-4 py-12'>
          <Skeleton className='h-8 w-[45%]' />
          <Skeleton className='h-4 w-full' />
          <Skeleton className='h-4 w-[90%]' />
          <Skeleton className='h-4 w-[80%]' />
        </div>
      </PublicLayout>
    )
  }

  if (!hasContent) {
    return (
      <PublicLayout>
        <BrandAbout />
      </PublicLayout>
    )
  }

  if (isUrl) {
    return (
      <PublicLayout showMainContainer={false}>
        <iframe
          src={rawContent}
          className='h-[calc(100vh-3.5rem)] w-full border-0'
          title={t('About')}
          sandbox='allow-forms allow-popups allow-popups-to-escape-sandbox allow-scripts'
        />
      </PublicLayout>
    )
  }

  if (contentIsHtml) {
    return (
      <PublicLayout showMainContainer={false}>
        <RichContent
          mode='html'
          htmlVariant='isolated'
          content={rawContent}
          className='prose-neutral dark:prose-invert max-w-none'
        />
      </PublicLayout>
    )
  }

  return (
    <PublicLayout>
      <div className='mx-auto max-w-6xl px-4 py-8'>
        <RichContent
          mode='markdown'
          content={rawContent}
          className='prose-neutral dark:prose-invert max-w-none'
        />
      </div>
    </PublicLayout>
  )
}
