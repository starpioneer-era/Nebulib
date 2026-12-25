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
import { Link, useNavigate, useSearch } from '@tanstack/react-router'
import {
  ArrowUpRight,
  ChartNoAxesColumn,
  ChartPie,
  History,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { ErrorState } from '@/components/error-state'
import { PublicLayout } from '@/components/layout'
import { Footer } from '@/components/layout/components/footer'
import { PageTransition } from '@/components/page-transition'
import { Skeleton } from '@/components/ui/skeleton'
import { SiteThemeScope } from '@/context/site-style-provider'
import { ModelIllustration } from '@/features/home/components/sections/ModelIllustration'
import { useCapabilityCatalog } from '@/features/pricing/capability-catalog'

import {
  MarketShareSection,
  ModelsSection,
  PulseSection,
  RankingsHero,
} from './components'
import { useRankings } from './hooks/use-rankings'
import type { RankingPeriod } from './types'

import '@/styles/site-design.css'
import '@/styles/rankings-trial.css'

const VALID_PERIODS = new Set<RankingPeriod>(['today', 'week', 'month', 'year'])

export function Rankings() {
  const { t } = useTranslation()
  const search = useSearch({ from: '/rankings/' })
  const navigate = useNavigate()

  const period: RankingPeriod = VALID_PERIODS.has(
    search.period as RankingPeriod
  )
    ? (search.period as RankingPeriod)
    : 'week'

  const rankingsQuery = useRankings(period)
  const snapshot = rankingsQuery.data?.data

  const handlePeriodChange = (next: RankingPeriod) => {
    navigate({
      to: '/rankings',
      search: (prev) => ({ ...prev, period: next }),
    })
  }

  let content: ReactNode
  if (rankingsQuery.isLoading) {
    content = <RankingsLoading />
  } else if (!snapshot) {
    content = (
      <RankingsError
        message={
          rankingsQuery.error instanceof Error
            ? rankingsQuery.error.message
            : t('Unable to load rankings data')
        }
      />
    )
  } else {
    const noUsage =
      !snapshot.models_history?.points?.length &&
      !snapshot.vendor_share_history?.points?.length &&
      !snapshot.models.length &&
      !snapshot.vendors.length &&
      !snapshot.top_movers.length &&
      !snapshot.top_droppers.length
    content = noUsage ? (
      <RankingsEmpty />
    ) : (
      <div className='rankings-breakdown'>
        <ModelsSection
          history={snapshot.models_history}
          rows={snapshot.models}
          period={period}
        />
        <MarketShareSection
          history={snapshot.vendor_share_history}
          rows={snapshot.vendors}
          period={period}
        />
        <PulseSection
          movers={snapshot.top_movers}
          droppers={snapshot.top_droppers}
        />
      </div>
    )
  }

  return (
    <SiteThemeScope>
      <div className='site-design-surface rankings-ui-trial'>
        <PublicLayout showMainContainer={false}>
          <main>
            <PageTransition className='rankings-page-shell'>
              <RankingsHero
                period={period}
                onPeriodChange={handlePeriodChange}
              />

              {content}
            </PageTransition>
          </main>
          <Footer />
        </PublicLayout>
      </div>
    </SiteThemeScope>
  )
}

function RankingsEmpty() {
  const { t } = useTranslation()
  const categories = useCapabilityCatalog()
  return (
    <>
      <div className='rankings-quiet rankings-card border'>
        <div>
          <p
            role='status'
            className='flex items-center gap-2 text-lg font-semibold'
          >
            <History
              aria-hidden='true'
              className='text-primary size-5 shrink-0'
            />
            {t('No history data available')}
          </p>
          <p className='text-muted-foreground mt-2 text-sm leading-relaxed'>
            {t('Try another time period or explore models by task below.')}
          </p>
          <ul className='text-muted-foreground grid grid-cols-2 gap-x-5 gap-y-3 text-sm sm:flex sm:flex-wrap'>
            <li>
              <ChartNoAxesColumn aria-hidden='true' />
              {t('Top Models')}
            </li>
            <li>
              <ChartPie aria-hidden='true' />
              {t('Market Share')}
            </li>
            <li>
              <TrendingUp aria-hidden='true' />
              {t('Trending up')}
            </li>
            <li>
              <TrendingDown aria-hidden='true' />
              {t('Trending down')}
            </li>
          </ul>
        </div>
        <svg
          className='rankings-podium'
          viewBox='0 0 300 168'
          fill='none'
          aria-hidden='true'
        >
          <g stroke='currentColor' opacity='.18'>
            <path d='m7 107 143 55 143-55M7 96l143 55 143-55' />
            <path
              d='m11 84 139 53 139-53M150 6v149M61 34v85M239 34v85'
              strokeDasharray='2 5'
            />
            <ellipse
              cx='150'
              cy='95'
              rx='135'
              ry='45'
              transform='rotate(-12 150 95)'
            />
          </g>
          <g stroke='currentColor' strokeWidth='1.4' strokeLinejoin='round'>
            {[
              { x: 88, y: 72, height: 38 },
              { x: 212, y: 82, height: 28 },
              { x: 150, y: 38, height: 92 },
            ].map(({ x, y, height }) => (
              <g key={x} transform={`translate(${x} ${y})`}>
                <path
                  d={`M-31 0 0-12 31 0v${height}l-31 12-31-12Z`}
                  fill='var(--card)'
                />
                <path
                  d={`M-31 0 0 12v${height}l-31-12Z`}
                  fill='currentColor'
                  fillOpacity={x === 150 ? 0.32 : 0.09}
                />
                <path
                  d={`M31 0 0 12v${height}l31-12Z`}
                  fill='currentColor'
                  fillOpacity={x === 150 ? 0.78 : 0.26}
                />
                <path
                  d='M-31 0 0-12 31 0 0 12Z'
                  fill='currentColor'
                  fillOpacity='.06'
                />
              </g>
            ))}
          </g>
          <g fill='var(--signal, #ff8748)' className='rankings-beacon'>
            <circle cx='150' cy='15' r='12' opacity='.17' />
            <circle cx='150' cy='15' r='5' />
          </g>
        </svg>
      </div>
      <nav aria-label={t('Model capabilities')} className='rankings-explore'>
        <div className='mb-4 flex flex-wrap items-center justify-between gap-2'>
          <h2 className='text-xl font-semibold'>
            {t('Find a model for your task')}
          </h2>
          <Link
            to='/pricing'
            className='text-primary inline-flex min-h-10 items-center gap-1.5 text-sm font-medium hover:underline'
          >
            {t('Compare models & costs')}
            <ArrowUpRight aria-hidden='true' className='size-4' />
          </Link>
        </div>
        <div className='grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5'>
          {categories.map(({ id, label, title, description }) => (
            <Link
              key={id}
              to='/pricing'
              search={{ category: id }}
              aria-label={label}
              className='rankings-card group hover:border-primary/50 min-w-0 border p-4 transition-colors sm:p-5'
            >
              <div className='mb-4 flex items-center justify-between'>
                <span className='capability-art' aria-hidden='true'>
                  <ModelIllustration category={id} />
                </span>
                <ArrowUpRight
                  aria-hidden='true'
                  className='text-muted-foreground group-hover:text-primary size-4'
                />
              </div>
              <strong className='font-semibold'>{label}</strong>
              <p className='text-muted-foreground mt-1.5 text-sm leading-relaxed'>
                <span className='lg:hidden'>{title}</span>
                <span className='hidden lg:inline'>{description}</span>
              </p>
            </Link>
          ))}
        </div>
      </nav>
    </>
  )
}

function RankingsLoading() {
  return (
    <div className='space-y-6'>
      <Skeleton className='h-[420px] w-full rounded-xl' />
      <Skeleton className='h-[360px] w-full rounded-xl' />
      <Skeleton className='h-[180px] w-full rounded-xl' />
    </div>
  )
}

function RankingsError(props: { message: string }) {
  const { t } = useTranslation()
  return (
    <ErrorState
      className='rankings-card'
      title={t('Unable to load rankings')}
      description={props.message}
    />
  )
}
