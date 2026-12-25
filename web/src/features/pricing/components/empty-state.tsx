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
  Boxes,
  Cable,
  Code2,
  RefreshCw,
  Search,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { EmptyState as SharedEmptyState } from '@/components/empty-state'
import { Button } from '@/components/ui/button'

export interface EmptyStateProps {
  searchQuery?: string
  hasActiveFilters: boolean
  onClearFilters: () => void
  catalogEmpty?: boolean
  onRefresh?: () => void
  refreshing?: boolean
}

export function EmptyState(props: EmptyStateProps) {
  const { t } = useTranslation()
  const hasSearch = Boolean(props.searchQuery?.trim())
  let description = t('No models match your current filters.')
  if (props.catalogEmpty) {
    description = t(
      'Check the model catalog later for available models and pricing.'
    )
  } else if (hasSearch) {
    description = t(
      'No results for "{{query}}". Try adjusting your search or filters.',
      { query: props.searchQuery }
    )
  }

  return (
    <>
      <SharedEmptyState
        className='pricing-catalog-empty'
        bordered
        icon={props.catalogEmpty ? Boxes : Search}
        title={
          props.catalogEmpty
            ? t('No models are listed yet.')
            : t('No models found')
        }
        description={description}
        action={
          props.catalogEmpty && props.onRefresh ? (
            <Button
              variant='outline'
              size='sm'
              onClick={props.onRefresh}
              disabled={props.refreshing}
            >
              <RefreshCw
                className={
                  props.refreshing ? 'motion-safe:animate-spin' : undefined
                }
                aria-hidden='true'
              />
              {t('Refresh')}
            </Button>
          ) : (
            (props.hasActiveFilters || hasSearch) && (
              <Button
                variant='outline'
                size='sm'
                onClick={props.onClearFilters}
              >
                {t('Clear all filters')}
              </Button>
            )
          )
        }
      />
      {props.catalogEmpty && (
        <nav aria-label={t('Quickstart')} className='pricing-start-links'>
          <Link to='/docs' hash='api-setup' aria-label={t('API setup')}>
            <Code2 aria-hidden='true' />
            <span>
              <strong>{t('API setup')}</strong>
              <small>
                {t(
                  'Find your API address and the fields needed for a request.'
                )}
              </small>
            </span>
            <ArrowUpRight aria-hidden='true' />
          </Link>
          <Link to='/docs' hash='clients' aria-label={t('Client setup')}>
            <Cable aria-hidden='true' />
            <span>
              <strong>{t('Client setup')}</strong>
              <small>
                {t(
                  'Choose a compatible provider format in the app, then enter the API address, your key, and the model name.'
                )}
              </small>
            </span>
            <ArrowUpRight aria-hidden='true' />
          </Link>
        </nav>
      )}
    </>
  )
}
