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
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { EmptyState } from '@/components/empty-state'
import { ErrorState } from '@/components/error-state'
import { LoadingState } from '@/components/loading-state'
import { Button } from '@/components/ui/button'
import { ModelCodeSamples } from '@/features/pricing/components/model-details-api'
import { usePricingData } from '@/features/pricing/hooks/use-pricing-data'

const EXAMPLE_ENDPOINTS = new Set([
  'openai',
  'openai-response',
  'anthropic',
  'gemini',
  'embeddings',
  'image-generation',
])

export default function ModelSetupGuide(props: {
  model: string
  baseUrl: string
}) {
  const { t } = useTranslation()
  const pricing = usePricingData()
  const model = pricing.models.find((item) => item.model_name === props.model)

  if (pricing.isLoading) return <LoadingState />
  if (pricing.error) {
    return (
      <ErrorState
        title={t('Model information could not be loaded')}
        onRetry={() => void pricing.refetch()}
      />
    )
  }
  if (!model) {
    return (
      <EmptyState
        title={t('Model not found')}
        action={
          <Button
            role='link'
            className='min-h-10 whitespace-normal'
            variant='outline'
            render={<Link to='/pricing' />}
          >
            {t('View models and pricing')}
          </Button>
        }
      />
    )
  }

  const endpointMap = pricing.endpointMap as Record<
    string,
    { path?: string; method?: string }
  >
  const supportedEndpoints = (model.supported_endpoint_types ?? []).filter(
    (type) => EXAMPLE_ENDPOINTS.has(type) && endpointMap[type]?.path
  )
  const exampleModel = {
    ...model,
    supported_endpoint_types: supportedEndpoints,
  }

  const canUsePlayground = model.supported_endpoint_types?.includes('openai')

  return (
    <div className='min-w-0 space-y-6'>
      <section
        aria-labelledby='model-connection-title'
        className='bg-muted/30 min-w-0 space-y-5 rounded-xl border p-4 sm:p-5'
      >
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <h3 id='model-connection-title' className='text-base font-semibold'>
            {t('Connection details')}
          </h3>
          <Button
            role='link'
            className='h-auto min-h-10 whitespace-normal'
            variant='outline'
            render={<Link to='/pricing' />}
          >
            {t('Change model')}
          </Button>
        </div>
        <dl className='min-w-0 space-y-4'>
          <div className='min-w-0'>
            <dt className='text-muted-foreground text-sm'>
              {t('Selected model')}
            </dt>
            <dd className='mt-1 flex min-w-0 items-start justify-between gap-3'>
              <code className='min-w-0 py-1.5 text-sm font-semibold break-all'>
                {model.model_name}
              </code>
              <CopyButton
                value={model.model_name}
                aria-label={t('Copy model name')}
              />
            </dd>
          </div>
          <div className='min-w-0 border-t pt-4'>
            <dt className='text-muted-foreground text-sm'>
              {t('API base URL')}
            </dt>
            <dd className='mt-1 flex min-w-0 items-start justify-between gap-3'>
              <code className='min-w-0 py-1.5 text-sm break-all'>
                {props.baseUrl}
              </code>
              <CopyButton
                value={props.baseUrl}
                aria-label={t('Copy API base URL')}
              />
            </dd>
          </div>
        </dl>
      </section>
      <section aria-labelledby='model-preparation-title' className='space-y-3'>
        <h3 id='model-preparation-title' className='text-base font-semibold'>
          {t('Before you start')}
        </h3>
        <p className='text-muted-foreground text-sm'>
          {t(
            'Check your balance and have an API key ready before sending a request.'
          )}
        </p>
        <div className='flex flex-wrap gap-2'>
          <Button
            role='link'
            className='h-auto min-h-10 whitespace-normal'
            render={<Link to='/keys' />}
          >
            {t('Manage API keys')}
          </Button>
          <Button
            role='link'
            className='h-auto min-h-10 whitespace-normal'
            variant='outline'
            render={<Link to='/wallet' />}
          >
            {t('Open wallet')}
          </Button>
        </div>
      </section>
      <section
        aria-labelledby='model-request-title'
        className='min-w-0 space-y-3 border-t pt-6'
      >
        <h3 id='model-request-title' className='text-base font-semibold'>
          {t('Send your first API request')}
        </h3>
        {canUsePlayground && (
          <Button
            role='link'
            className='h-auto min-h-10 text-center whitespace-normal'
            variant='outline'
            render={
              <Link to='/playground' search={{ model: model.model_name }} />
            }
          >
            {t('Try in playground')}
          </Button>
        )}
        {!canUsePlayground && !!model.supported_endpoint_types?.length && (
          <p className='text-muted-foreground text-sm'>
            {t(
              'This model has no playground preview. Follow the integration instructions below.'
            )}
          </p>
        )}
        {supportedEndpoints.length > 0 ? (
          <>
            <p className='text-muted-foreground text-sm'>
              {t(
                'Use an API key from your account. The selected model is already filled in.'
              )}
            </p>
            <ModelCodeSamples
              key={model.model_name}
              baseUrl={props.baseUrl.replace(/\/v1$/, '')}
              model={exampleModel}
              endpointMap={endpointMap}
            />
          </>
        ) : (
          <p className='text-muted-foreground text-sm'>
            {t(
              'Code examples are not available for this model yet. Check its API details before sending a request.'
            )}
          </p>
        )}
      </section>
      <nav
        aria-label={t('Next steps')}
        className='flex flex-wrap gap-2 border-t pt-6'
      >
        <Button
          role='link'
          className='h-auto min-h-10 text-center whitespace-normal'
          variant='outline'
          render={
            <Link
              to='/pricing/$modelId'
              params={{ modelId: model.model_name }}
            />
          }
        >
          {t('View model details')}
        </Button>
        <Button
          role='link'
          className='h-auto min-h-10 text-center whitespace-normal'
          variant='outline'
          render={
            <Link
              to='/docs'
              search={{ model: model.model_name }}
              hash='troubleshooting'
              resetScroll={false}
              hashScrollIntoView={{ block: 'start' }}
            />
          }
        >
          {t('Troubleshooting')}
        </Button>
      </nav>
    </div>
  )
}
