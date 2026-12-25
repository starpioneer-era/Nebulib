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
import { Activity } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'

import type { RankingPeriod } from '../types'

const PERIODS: { id: RankingPeriod; labelKey: string }[] = [
  { id: 'today', labelKey: 'Today' },
  { id: 'week', labelKey: 'Week' },
  { id: 'month', labelKey: 'Month' },
  { id: 'year', labelKey: 'Year' },
]

type RankingsHeroProps = {
  period: RankingPeriod
  onPeriodChange: (period: RankingPeriod) => void
}

export function RankingsHero(props: RankingsHeroProps) {
  const { t } = useTranslation()

  return (
    <section className='rankings-hero'>
      <div className='min-w-0'>
        <div className='rankings-signal'>
          <Activity key={props.period} size={17} aria-hidden='true' />
          {t('API usage')}
        </div>
        <h1>{t('Rankings')}</h1>
        <p className='rankings-hero-description'>
          {t(
            'Discover the most-used models and rising vendors on the platform, updated from live usage data.'
          )}
        </p>
      </div>
      <div className='rankings-period-control'>
        <p className='rankings-period-label'>{t('Period')}</p>
        <Tabs
          className='rankings-period-tabs'
          value={props.period}
          onValueChange={(value) => {
            const period = PERIODS.find((item) => item.id === value)
            if (period) props.onPeriodChange(period.id)
          }}
        >
          <TabsList aria-label={t('Period')} activateOnFocus={false}>
            {PERIODS.map((period) => (
              <TabsTrigger key={period.id} value={period.id}>
                {t(period.labelKey)}
              </TabsTrigger>
            ))}
            <TabsIndicator />
          </TabsList>
        </Tabs>
      </div>
    </section>
  )
}
