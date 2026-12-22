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
  ArrowLeft,
  ArrowUpRight,
  Calculator,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { Combobox } from '@/components/ui/combobox'
import { Input } from '@/components/ui/input'
import { toIntlLocale } from '@/i18n/languages'
import { formatBillingCurrencyFromUSD } from '@/lib/currency'
import { formatNumber } from '@/lib/format'
import { useSystemConfigStore } from '@/stores/system-config-store'

import { matchesCategory, useCapabilityCatalog } from '../capability-catalog'
import {
  CAPABILITY_LABEL_KEYS,
  FILTER_ALL,
  getEndpointTypeLabels,
  QUOTA_TYPE_VALUES,
} from '../constants'
import {
  defaultUsage,
  estimateCost,
  validCount,
  type Usage,
} from '../lib/estimate'
import type { PricingModel } from '../types'
import { ModelPriceCell } from './model-price-cell'

const examples: PricingModel[] = import.meta.env.DEV
  ? [
      {
        id: 1,
        model_name: 'Demo · Swift',
        quota_type: 0,
        model_ratio: 0.5,
        completion_ratio: 2,
        enable_groups: [],
        supported_endpoint_types: ['openai'],
        context_length: 32768,
        max_output_tokens: 4096,
        capabilities: ['streaming', 'tools'],
        output_modalities: ['text'],
      },
      {
        id: 2,
        model_name: 'Demo · Reason',
        quota_type: 0,
        model_ratio: 1.5,
        completion_ratio: 4,
        enable_groups: [],
        supported_endpoint_types: ['openai', 'openai-response'],
        context_length: 131072,
        max_output_tokens: 16384,
        capabilities: ['reasoning', 'streaming', 'vision'],
        output_modalities: ['text'],
      },
      {
        id: 3,
        model_name: 'Demo · Canvas',
        quota_type: 1,
        model_ratio: 0,
        completion_ratio: 0,
        model_price: 0.02,
        enable_groups: [],
        supported_endpoint_types: ['image-generation'],
        output_modalities: ['image'],
      },
    ]
  : []

function money(value: number) {
  return formatBillingCurrencyFromUSD(value, {
    abbreviate: false,
    digitsLarge: 2,
    digitsSmall: 6,
    showSymbol: true,
  })
}

function UsageFields({
  usage,
  onChange,
}: {
  usage: Usage
  onChange: (value: Usage) => void
}) {
  const { t } = useTranslation()
  const fields = [
    ['requests', t('Daily requests')],
    ['input', t('Input tokens per request')],
    ['output', t('Output tokens per request')],
  ] as const
  return (
    <section
      aria-label={t('Estimated usage')}
      className='bg-card rounded-2xl border p-4 sm:px-6 sm:py-5'
    >
      <div className='mb-4 flex items-center justify-between gap-2'>
        <h2 className='flex items-center gap-2 font-semibold'>
          <Calculator className='text-primary size-4' />
          {t('Estimated usage')}
        </h2>
        <Button
          variant='ghost'
          size='sm'
          onClick={() => onChange(defaultUsage)}
        >
          <RotateCcw />
          {t('Reset usage')}
        </Button>
      </div>
      <div className='grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-6'>
        {fields.map(([field, label]) => (
          <label
            key={field}
            className='grid min-w-0 content-end gap-2 text-sm first:col-span-2 sm:first:col-span-1'
          >
            <span className='text-muted-foreground'>{label}</span>
            <Input
              type='text'
              inputMode='numeric'
              autoComplete='off'
              value={usage[field]}
              className='bg-background h-11 text-base font-medium tabular-nums'
              aria-invalid={!validCount(usage[field])}
              onChange={(event) =>
                onChange({ ...usage, [field]: event.target.value })
              }
            />
          </label>
        ))}
      </div>
      {fields.some(([field]) => !validCount(usage[field])) && (
        <p role='alert' className='text-destructive mt-3 text-sm'>
          {t('Enter a whole number from 0 to 999,999,999.')}
        </p>
      )}
    </section>
  )
}

function ModelFacts({ model }: { model: PricingModel }) {
  const { t, i18n } = useTranslation()
  const categories = useCapabilityCatalog()
  const endpoints: Record<string, string> = getEndpointTypeLabels(t)
  const tokens = (n?: number) =>
    n && n > 0
      ? `${formatNumber(n, toIntlLocale(i18n.language))} tokens`
      : undefined
  const facts = [
    [
      t('Typical use'),
      categories
        .filter((c) => matchesCategory(model, c.id))
        .map((c) => c.title)
        .join(' · '),
    ],
    [t('Context window'), tokens(model.context_length)],
    [t('Max output'), tokens(model.max_output_tokens)],
    [
      t('API formats'),
      model.supported_endpoint_types?.map((k) => endpoints[k] ?? k).join(' · '),
    ],
    [
      t('Model features'),
      model.capabilities
        ?.map((k) => t(CAPABILITY_LABEL_KEYS[k] ?? k))
        .join(' · '),
    ],
  ] as const
  return (
    <dl className='grid divide-y text-sm md:row-span-5 md:grid-rows-subgrid'>
      {facts.map(([label, value]) => (
        <div className='flex justify-between gap-3 py-3' key={label}>
          <dt className='text-muted-foreground shrink-0'>{label}</dt>
          <dd className='min-w-0 text-right wrap-anywhere'>
            {value || t('Not provided by the catalog')}
          </dd>
        </div>
      ))}
    </dl>
  )
}

export function ModelComparison({
  models,
  demo,
  group,
}: {
  models: PricingModel[]
  demo: boolean
  group: string
}) {
  const { t } = useTranslation()
  useSystemConfigStore((state) => state.config.currency)
  const catalog = demo ? examples : models
  const [usage, setUsage] = useState(defaultUsage)
  const [names, setNames] = useState(() =>
    catalog.slice(0, 2).map((m) => m.model_name)
  )
  const current = names.flatMap(
    (name) => catalog.find((model) => model.model_name === name) ?? []
  )
  const available = catalog.filter((model) => !names.includes(model.model_name))
  const selected = [
    ...current,
    ...available.slice(0, Math.max(0, 2 - current.length)),
  ]
  const remaining = catalog.filter((model) => !selected.includes(model))
  const pick = (items: PricingModel[]) =>
    setNames(items.map((model) => model.model_name))
  const comparisons = selected.map((model) => ({
    model,
    result: estimateCost(model, usage, group),
  }))
  const options = catalog.map((m) => ({
    value: m.model_name,
    label: m.model_name,
  }))
  const errors = {
    invalid: t('Check the usage values above.'),
    variable: t('Pricing depends on the request. See model details.'),
    missing: t('Not enough pricing data'),
    limit: t('Exceeds the context or output limit'),
  }
  return (
    <div className='space-y-5 pt-3 md:space-y-6'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <Link
          to='/pricing'
          search
          className='text-muted-foreground hover:text-primary inline-flex min-h-10 items-center gap-2 text-sm'
        >
          <ArrowLeft className='size-4' />
          {t('Back to marketplace')}
        </Link>
        {selected.length < 3 && remaining.length > 0 && (
          <Button
            className='min-h-10'
            onClick={() => pick([...selected, remaining[0]])}
          >
            <Plus />
            {t('Add a model')}
          </Button>
        )}
      </div>
      <header>
        <h1 className='text-3xl font-semibold tracking-tight sm:text-4xl'>
          {t('Compare models & costs')}
        </h1>
        <p className='text-muted-foreground mt-3 text-sm leading-relaxed'>
          {t(
            'Estimate the cost of the same workload across up to three models.'
          )}
        </p>
      </header>
      {demo && (
        <p className='border-primary/20 bg-primary/5 rounded-xl border px-4 py-3 text-sm leading-relaxed'>
          {t(
            'Demo only. This local catalog is empty. These models and prices are fictional and cannot be used for requests.'
          )}
        </p>
      )}
      {selected.length === 0 && (
        <p>
          {t(
            'No matching models. Return to the marketplace to change the filters.'
          )}
        </p>
      )}
      {selected.length > 0 && (
        <>
          <UsageFields usage={usage} onChange={setUsage} />
          {comparisons.length > 1 && (
            <div className='bg-primary/5 rounded-xl px-4 py-3 text-sm md:hidden'>
              <p className='text-muted-foreground mb-2 text-xs font-medium'>
                {t('Estimated cost for 30 days')}
              </p>
              <dl className='grid gap-2'>
                {comparisons.map(({ model, result }) => (
                  <div
                    key={model.model_name}
                    className='flex items-baseline justify-between gap-2'
                  >
                    <dt className='min-w-0 wrap-anywhere'>
                      {model.model_name}
                    </dt>
                    <dd className='text-primary max-w-1/2 text-right font-semibold wrap-anywhere tabular-nums'>
                      {result.error ? '—' : money(result.monthly)}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
          <section
            aria-label={t('Model comparison')}
            className='grid gap-x-5 gap-y-4 md:auto-cols-fr md:grid-flow-col md:grid-rows-[repeat(9,auto)] md:gap-y-0'
          >
            {comparisons.map(({ model, result }, index) => {
              return (
                <article
                  key={model.model_name}
                  className='bg-card grid min-w-0 rounded-2xl border px-4 shadow-xs md:row-span-9 md:grid-rows-subgrid lg:px-6'
                >
                  <div className='flex items-center gap-1 py-5'>
                    <Combobox
                      options={options}
                      value={model.model_name}
                      className='flex-1'
                      aria-label={t('Model {{number}}', { number: index + 1 })}
                      searchPlaceholder={t('Search by model name')}
                      onValueChange={(name) => {
                        const replacement = catalog.find(
                          (m) => m.model_name === name
                        )
                        if (!replacement) return
                        const next = [...selected]
                        const previous = next.indexOf(replacement)
                        if (previous >= 0) next[previous] = model
                        next[index] = replacement
                        pick(next)
                      }}
                    />
                    {selected.length > 2 && (
                      <Button
                        size='icon'
                        variant='ghost'
                        aria-label={t('Remove {{name}}', {
                          name: model.model_name,
                        })}
                        onClick={() =>
                          pick(selected.filter((m) => m !== model))
                        }
                      >
                        <X />
                      </Button>
                    )}
                  </div>
                  <div className='from-primary/10 to-primary/3 rounded-xl bg-linear-to-br p-4'>
                    <p className='text-muted-foreground text-xs font-medium'>
                      {t('Estimated cost for 30 days')}
                    </p>
                    <div aria-live='polite' aria-atomic='true' className='mt-2'>
                      {result.error ? (
                        <p className='text-sm leading-6'>
                          {errors[result.error]}
                        </p>
                      ) : (
                        <>
                          <strong className='text-primary block text-3xl font-semibold tracking-tight wrap-anywhere tabular-nums'>
                            {money(result.monthly)}
                          </strong>
                          <p className='text-muted-foreground mt-1 text-sm'>
                            {t('{{cost}} per day', {
                              cost: money(result.daily),
                            })}
                          </p>
                        </>
                      )}
                    </div>
                  </div>
                  <div className='border-b py-4'>
                    {result.error === 'missing' ? (
                      <p className='text-muted-foreground text-sm'>
                        {t('Not provided by the catalog')}
                      </p>
                    ) : (
                      <ModelPriceCell
                        model={model}
                        showExpression={false}
                        options={{ tokenUnit: 'M', selectedGroup: group }}
                      />
                    )}
                    {model.quota_type === QUOTA_TYPE_VALUES.REQUEST &&
                      !result.error && (
                        <p className='text-muted-foreground mt-2 text-xs'>
                          {t(
                            'Per request. Token counts do not affect this estimate.'
                          )}
                        </p>
                      )}
                  </div>
                  <ModelFacts model={model} />
                  {!demo && (
                    <Link
                      className='text-primary flex items-center justify-between gap-2 border-t py-4 text-sm font-medium hover:underline'
                      to='/pricing/$modelId'
                      params={{ modelId: model.model_name }}
                    >
                      {t('View model details')}
                      <ArrowUpRight className='size-4' />
                    </Link>
                  )}
                </article>
              )
            })}
          </section>
          <p className='text-muted-foreground text-xs leading-6'>
            {group === FILTER_ALL
              ? t(
                  'Estimates use the lowest available group rate for each model.'
                )
              : t('Estimates use the {{group}} group rate.', { group })}{' '}
            ·{' '}
            {t(
              'Assumes 30 days of steady use. Excludes cache discounts, top-up adjustments and extra charges. Actual costs may vary.'
            )}
          </p>
        </>
      )}
    </div>
  )
}
