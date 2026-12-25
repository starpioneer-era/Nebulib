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
import { ArrowUpRight, ChartPie } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { toIntlLocale } from '@/i18n/languages'
import { formatLogQuota, formatNumber, formatQuota } from '@/lib/format'

import type { QuotaDataItem } from '../../types'

function groupSpend(data: QuotaDataItem[]) {
  const models = new Map<
    string,
    { model: string; cost: number; requests: number }
  >()
  let total = 0
  for (const row of data) {
    const model = row.model_name?.trim() ?? ''
    const current = models.get(model) ?? { model, cost: 0, requests: 0 }
    current.cost += row.quota ?? 0
    current.requests += row.count ?? 0
    total += row.quota ?? 0
    models.set(model, current)
  }
  const rows = [...models.values()].sort(
    (a, b) => b.cost - a.cost || b.requests - a.requests
  )
  return { rows, total }
}

export function SpendAnalysis({
  data,
  loading,
  scope,
  compact = false,
}: {
  data: QuotaDataItem[]
  loading: boolean
  scope?: string
  compact?: boolean
}) {
  const { t, i18n } = useTranslation()
  const [expanded, setExpanded] = useState(false)
  const { rows, total } = useMemo(() => groupSpend(data), [data])
  const locale = toIntlLocale(i18n.language)
  const percentage = new Intl.NumberFormat(locale, {
    style: 'percent',
    maximumFractionDigits: 1,
  })
  if (compact) {
    if (
      loading ||
      !Number.isFinite(total) ||
      total <= 0 ||
      rows.some((row) => row.cost < 0)
    ) {
      return null
    }
    const parts = rows.filter((row) => row.cost > 0).slice(0, 3)
    const rest = rows.slice(3).reduce((amount, row) => amount + row.cost, 0)
    if (rest > 0) parts.push({ model: '', cost: rest, requests: 0 })
    return (
      <section
        className='daily-mix'
        aria-label={t('Spend by model · Last 24 hours')}
      >
        <h4>{t('Spend by model · Last 24 hours')}</h4>
        <div className='daily-track' aria-hidden='true'>
          {parts.map((part, index) => (
            <span
              key={index === 3 ? 'rest' : `model:${part.model}`}
              style={{ width: `${(part.cost / total) * 100}%` }}
            />
          ))}
        </div>
        <ul>
          {parts.map((part, index) => {
            const label =
              index === 3 ? t('Other models') : part.model || t('Unknown')
            return (
              <li key={index === 3 ? 'rest' : `model:${part.model}`}>
                <span title={label}>{label}</span>
                <strong>{percentage.format(part.cost / total)}</strong>
              </li>
            )
          })}
        </ul>
      </section>
    )
  }
  return (
    <Card id='spend' data-card-hover='false' className='scroll-mt-4 gap-0 py-0'>
      <CardContent className='px-4 sm:px-5' aria-busy={loading}>
        <div className='flex flex-wrap items-center justify-between gap-3 py-4'>
          <h3 className='flex min-w-0 flex-wrap items-center gap-2 font-semibold'>
            <ChartPie className='text-primary size-5' aria-hidden='true' />
            {t('Cost analysis')}
            {scope && (
              <span className='text-muted-foreground text-sm font-normal wrap-anywhere'>
                {scope}
              </span>
            )}
          </h3>
          {rows.length > 0 && !loading && (
            <span className='text-muted-foreground text-sm'>
              {t('Total cost')}{' '}
              <strong className='text-foreground ms-1 font-mono text-base'>
                {formatQuota(total)}
              </strong>
            </span>
          )}
        </div>
        {loading && <Skeleton className='mb-4 h-24' />}
        {!loading && rows.length === 0 && (
          <div className='flex flex-wrap items-center justify-between gap-2 border-t py-4'>
            <span className='text-muted-foreground text-sm'>
              {t('No data available')}
            </span>
            <Button
              variant='link'
              size='sm'
              role='link'
              render={<Link to='/pricing' hash='compare' />}
            >
              {t('Model comparison')} <ArrowUpRight aria-hidden='true' />
            </Button>
          </div>
        )}
        {!loading && rows.length > 0 && (
          <>
            <ul className='spend-list'>
              {(expanded ? rows : rows.slice(0, 3)).map(
                ({ model, cost, requests }) => {
                  const share = total > 0 ? cost / total : 0
                  const name = model || t('Unknown')
                  return (
                    <li key={model}>
                      <div className='min-w-0'>
                        <strong className='font-medium wrap-anywhere'>
                          {name}
                        </strong>
                        <div className='mt-1 flex items-center gap-3'>
                          <Progress
                            aria-label={name}
                            value={share * 100}
                            className='flex-1'
                          />
                          <span className='text-muted-foreground text-xs tabular-nums'>
                            {total > 0 ? percentage.format(share) : '—'}
                          </span>
                        </div>
                      </div>
                      <dl>
                        <div>
                          <dt>{t('Requests')}</dt>
                          <dd>{formatNumber(requests, locale)}</dd>
                        </div>
                        <div>
                          <dt>{t('Cost')}</dt>
                          <dd>{formatLogQuota(cost)}</dd>
                        </div>
                        <div>
                          <dt>{t('Avg. cost per request')}</dt>
                          <dd>
                            {requests > 0
                              ? formatLogQuota(cost / requests)
                              : '—'}
                          </dd>
                        </div>
                      </dl>
                    </li>
                  )
                }
              )}
            </ul>
            {rows.length > 3 && (
              <div className='border-t py-2 text-center'>
                <Button
                  size='sm'
                  variant='ghost'
                  aria-expanded={expanded}
                  onClick={() => setExpanded((value) => !value)}
                >
                  {expanded ? t('Collapse') : t('Show All')}
                </Button>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}
