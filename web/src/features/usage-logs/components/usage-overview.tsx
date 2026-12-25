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
import { CircleAlert, ChartNoAxesColumn } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import {
  formatNumber,
  formatLogQuota,
  formatTimestampToDate,
} from '@/lib/format'

import { summarizeUsage, type UsageEntry } from '../lib/usage-summary'

import '@/styles/usage-overview.css'

type UsageOverviewProps = {
  rows: readonly UsageEntry[]
  visible: boolean
  errorsOnly: boolean
  onChange: (enabled: boolean) => void
}

export function UsageOverview({
  rows,
  visible,
  errorsOnly,
  onChange,
}: UsageOverviewProps) {
  const { t } = useTranslation()
  const stats = visible ? summarizeUsage(rows) : null
  return (
    <div className='usage-page-overview'>
      {stats && stats.samples.length > 0 ? (
        <>
          <div className='usage-page-tokens'>
            <div>
              <span>
                {t('Current page')} · {t('Tokens')}
              </span>
              <strong>{formatNumber(stats.total)}</strong>
            </div>
            {stats.total > 0 && (
              <div
                className='usage-spark'
                role='img'
                style={{ columnGap: `min(2px, ${35 / stats.samples.length}%)` }}
                aria-label={t('Tokens by request, oldest first')}
              >
                {stats.samples.map((sample) => (
                  <span
                    key={sample.id}
                    title={`${formatTimestampToDate(sample.time)} · ${formatNumber(sample.tokens)} ${t('Tokens')}`}
                    style={{ height: `${(sample.tokens / stats.peak) * 100}%` }}
                  />
                ))}
              </div>
            )}
          </div>
          {stats.models.length > 0 && (
            <div className='usage-models'>
              <span>{t('Top model costs on this page')}</span>
              <ul>
                {stats.models.map(([name, cost]) => (
                  <li key={name}>
                    <span title={name}>{name || t('Unknown')}</span>
                    <strong>{formatLogQuota(cost)}</strong>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      ) : (
        <span className='usage-page-label'>
          <ChartNoAxesColumn size={16} aria-hidden='true' />
          {t('Request logs')}
        </span>
      )}
      <Button
        type='button'
        variant={errorsOnly ? 'default' : 'outline'}
        aria-pressed={errorsOnly}
        size='sm'
        onClick={() => onChange(!errorsOnly)}
      >
        <CircleAlert aria-hidden='true' />
        {t('Errors only')}
      </Button>
    </div>
  )
}
