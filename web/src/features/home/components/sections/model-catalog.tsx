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
import { useQueryClient } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { ArrowUpRight, Boxes, LockKeyhole } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { EmptyState } from '@/components/empty-state'
import { ErrorState } from '@/components/error-state'
import { LoadingState } from '@/components/loading-state'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { getEndpointTypeLabels } from '@/features/pricing/constants'
import { usePricingData } from '@/features/pricing/hooks/use-pricing-data'
import { useStatus } from '@/hooks/use-status'
import { getModuleAccessFromStatus } from '@/lib/nav-modules'
import { STATUS_QUERY_KEY } from '@/lib/status-query'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth-store'

interface ModelCatalogProps {
  embedded?: boolean
}

export function ModelCatalog(props: ModelCatalogProps = {}) {
  const { t } = useTranslation()
  const Heading = props.embedded ? 'h3' : 'h2'
  const ModelHeading = props.embedded ? 'h4' : 'h3'
  const queryClient = useQueryClient()
  const { status, loading: statusLoading, error: statusError } = useStatus()
  const isAuthenticated = useAuthStore((state) => !!state.auth.user)
  const access = getModuleAccessFromStatus(status, 'pricing')
  const canReadPricing =
    !statusLoading &&
    !statusError &&
    access.enabled &&
    (!access.requireAuth || isAuthenticated)
  const { models, isLoading, error, refetch } = usePricingData(canReadPricing)
  const endpointLabels: Record<string, string> = getEndpointTypeLabels(t)
  let content: ReactNode

  if (statusLoading || (canReadPricing && isLoading)) {
    content = (
      <LoadingState
        className={props.embedded ? 'model-catalog-state' : undefined}
        message={t('Loading the model catalog...')}
      />
    )
  } else if (statusError || (canReadPricing && error)) {
    content = (
      <div role='alert'>
        <ErrorState
          className={props.embedded ? 'model-catalog-state' : undefined}
          title={t('The model catalog could not be loaded.')}
          description={t('Try again or open the full model catalog.')}
          onRetry={() => {
            if (statusError) {
              void queryClient.refetchQueries({ queryKey: STATUS_QUERY_KEY })
            } else {
              void refetch()
            }
          }}
        />
      </div>
    )
  } else if (!access.enabled) {
    content = (
      <EmptyState
        className={props.embedded ? 'model-catalog-state' : undefined}
        icon={Boxes}
        title={t('Model listings are not available.')}
        description={t(
          'The model catalog is currently disabled on this platform.'
        )}
      />
    )
  } else if (access.requireAuth && !isAuthenticated) {
    content = (
      <EmptyState
        className={props.embedded ? 'model-catalog-state' : undefined}
        icon={LockKeyhole}
        title={t('Sign in to view the model catalog.')}
        description={t(
          'This platform requires an account to view models and pricing.'
        )}
      />
    )
  } else if (models.length === 0) {
    content = (
      <EmptyState
        className={props.embedded ? 'model-catalog-state' : undefined}
        icon={Boxes}
        title={t('No models are listed yet.')}
        description={t(
          'Check the model catalog later for available models and pricing.'
        )}
      />
    )
  } else {
    content = (
      <div className='model-catalog-grid'>
        {models.slice(0, 4).map((model, index) => (
          <article
            key={model.model_name}
            aria-labelledby={`catalog-model-${index}`}
          >
            <Card className='model-catalog-card'>
              <CardHeader>
                <div className='model-catalog-mark' aria-hidden='true'>
                  <Boxes size={22} />
                </div>
                {model.vendor_name && (
                  <p className='model-catalog-vendor'>{model.vendor_name}</p>
                )}
                <ModelHeading id={`catalog-model-${index}`}>
                  {model.model_name}
                </ModelHeading>
              </CardHeader>
              <CardContent>
                {model.description && (
                  <p className='model-catalog-description'>
                    {model.description}
                  </p>
                )}
                {!!model.supported_endpoint_types?.length && (
                  <div className='model-catalog-protocols'>
                    {model.supported_endpoint_types.map((endpoint) => (
                      <Badge key={endpoint} variant='outline'>
                        {endpointLabels[endpoint] ?? endpoint}
                      </Badge>
                    ))}
                  </div>
                )}
                <Link to='/pricing' className='model-catalog-price-link'>
                  {t('Prices and limits in the model catalog')}
                  <ArrowUpRight size={15} aria-hidden='true' />
                </Link>
              </CardContent>
            </Card>
          </article>
        ))}
      </div>
    )
  }

  return (
    <section
      id='models'
      className={cn(
        'model-catalog-section',
        props.embedded ? 'model-catalog-embedded' : 'landing-section'
      )}
      aria-labelledby='model-catalog-title'
    >
      <div className={props.embedded ? 'model-catalog-inner' : 'landing-shell'}>
        <div className='section-heading'>
          <div>
            {!props.embedded && (
              <p className='section-kicker'>{t('Models on this platform')}</p>
            )}
            <Heading id='model-catalog-title'>
              {props.embedded
                ? t('Models on this platform')
                : t('Models & pricing')}
            </Heading>
            <p className='section-intro'>
              {t(
                'Browse models listed by this platform. Open the catalog for current prices and account access.'
              )}
            </p>
          </div>
          {access.enabled && (
            <Button
              className='landing-button'
              variant='outline'
              render={<Link to='/pricing' />}
            >
              {t('Models & pricing')}
              <ArrowUpRight aria-hidden='true' />
            </Button>
          )}
        </div>
        <div
          className='model-catalog-content'
          aria-busy={statusLoading || (canReadPricing && isLoading)}
        >
          {content}
        </div>
      </div>
    </section>
  )
}
