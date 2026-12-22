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
  ArrowUpRight,
  ArrowRight,
  WalletCards,
  ArrowDownLeft,
  Activity,
  Layers,
  Braces,
  MousePointerClick,
} from 'lucide-react'
import { lazy, Suspense } from 'react'
import { useTranslation } from 'react-i18next'

import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import type { PricingModel } from '@/features/pricing/types'
import { formatBillingCurrencyFromUSD } from '@/lib/currency'
import { useSystemConfigStore } from '@/stores/system-config-store'

// Keep the catalog's full pricing renderer off the initial path for empty catalogs.
const PriceCell = lazy(async () => ({
  default: (await import('@/features/pricing/components/model-price-cell'))
    .ModelPriceCell,
}))

interface RateProps {
  models: PricingModel[]
  rankedNames?: string[]
  priceRate: number
  usdExchangeRate: number
}
export function RatePreview(props: RateProps) {
  const { t } = useTranslation()
  const available = new Map(
    props.models.map((model) => [model.model_name, model])
  )
  const ranked: PricingModel[] = []
  for (const name of props.rankedNames ?? []) {
    const model = available.get(name)
    if (!model) continue
    ranked.push(model)
    available.delete(name)
    if (ranked.length === 3) break
  }
  const featured = ranked.length ? ranked : props.models.slice(0, 3)
  if (!featured.length) {
    const units = [
      {
        icon: Braces,
        title: t('By token'),
        detail: t('Check input and output prices separately.'),
      },
      {
        icon: MousePointerClick,
        title: t('By request'),
        detail: t('Check the cost of one call.'),
      },
      {
        icon: Layers,
        title: t('By usage'),
        detail: t('Some models bill by image or duration.'),
      },
    ]
    return (
      <section className='rate-preview' aria-labelledby='rates-title'>
        <h3 id='rates-title'>{t('How model pricing works')}</h3>
        <div className='rate-grid'>
          {units.map((unit) => (
            <div key={unit.title} className='rate-guide'>
              <unit.icon aria-hidden />
              <div>
                <strong>{unit.title}</strong>
                <span>{unit.detail}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    )
  }
  return (
    <section className='rate-preview' aria-labelledby='rates-title'>
      <h3 id='rates-title'>
        {ranked.length ? t('Popular model prices') : t('Featured model prices')}
      </h3>
      <div className='rate-grid'>
        {featured.map((model) => (
          <Link
            key={model.model_name}
            to='/pricing/$modelId'
            params={{ modelId: model.model_name }}
          >
            <strong>
              {model.model_name}
              <ArrowUpRight aria-hidden />
            </strong>
            <Suspense
              fallback={
                <span className='text-muted-foreground text-sm'>
                  {t('Loading...')}
                </span>
              }
            >
              <PriceCell
                model={model}
                options={{
                  priceRate: props.priceRate,
                  usdExchangeRate: props.usdExchangeRate,
                }}
                showExpression={false}
              />
            </Suspense>
          </Link>
        ))}
      </div>
    </section>
  )
}

export function WalletExample() {
  const { t } = useTranslation()
  const config = useSystemConfigStore((state) => state.config)
  const money = (value: number) =>
    formatBillingCurrencyFromUSD(value, {
      digitsLarge: 2,
      digitsSmall: 2,
      abbreviate: false,
    })
  const stages = [
    {
      id: 'topup',
      label: t('After top-up'),
      start: 10,
      change: 20,
      end: 30,
      action: t('Top-up received'),
      icon: ArrowDownLeft,
    },
    {
      id: 'usage',
      label: t('After API usage'),
      start: 30,
      change: -1.5,
      end: 28.5,
      action: t('API usage'),
      icon: Activity,
    },
  ]
  return (
    <section
      className='cost-walkthrough'
      id='billing'
      aria-labelledby='wallet-example-title'
    >
      <div className='cost-intro'>
        <h3 id='wallet-example-title'>{t('How your balance changes')}</h3>
        <p>
          {t(
            'Check prices in the model catalog. Once a top-up arrives, API calls draw from your balance. Review each charge in your request logs.'
          )}
        </p>
        <p>
          {t(
            'Available payment methods and the final amount appear in your wallet.'
          )}
        </p>
        <Link className='platform-inline' to='/wallet'>
          {t('Open wallet')} <ArrowRight aria-hidden />
        </Link>
      </div>
      <section className='sample-wallet' aria-label={t('Wallet example')}>
        <Tabs defaultValue='topup'>
          <div className='sample-wallet-nav'>
            <span>
              <WalletCards aria-hidden />
              {t('Wallet example')}
            </span>
            <TabsList aria-label={t('Balance changes')}>
              {stages.map((stage) => (
                <TabsTrigger key={stage.id} value={stage.id}>
                  {stage.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
          {stages.map((stage) => (
            <TabsContent key={stage.id} value={stage.id}>
              <div className='sample-credit'>
                <span>{t('Available balance')}</span>
                <strong>{money(stage.end)}</strong>
                <span aria-hidden='true'>{config.systemName}</span>
              </div>
              <dl>
                <div>
                  <dt>{t('Previous balance')}</dt>
                  <dd>{money(stage.start)}</dd>
                </div>
                <div>
                  <dt>
                    <stage.icon aria-hidden />
                    {stage.action}
                  </dt>
                  <dd>
                    {stage.change > 0 ? '+' : '−'}
                    {money(Math.abs(stage.change))}
                  </dd>
                </div>
              </dl>
            </TabsContent>
          ))}
        </Tabs>
      </section>
    </section>
  )
}
