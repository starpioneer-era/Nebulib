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
import {
  Link,
  useLocation,
  useSearch,
  useNavigate,
} from '@tanstack/react-router'
import { Boxes, Cable, Columns2, ReceiptText } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { ErrorState } from '@/components/error-state'
import { PublicLayout } from '@/components/layout'
import { PageTransition } from '@/components/page-transition'
import { Button } from '@/components/ui/button'

import { useCapabilityCatalog, matchesCategory } from './capability-catalog'
import {
  LoadingSkeleton,
  EmptyState,
  SearchBar,
  PricingTable,
  PricingSidebar,
  PricingToolbar,
  ModelCardGrid,
  ModelDetailsDrawer,
} from './components'
import { ModelComparison } from './components/model-comparison'
import { EXCLUDED_GROUPS, VIEW_MODES } from './constants'
import { useFilters } from './hooks/use-filters'
import { usePricingData } from './hooks/use-pricing-data'

import '@/styles/site-design.css'
import '@/styles/pricing-trial.css'

export function Pricing() {
  const { t } = useTranslation()
  const comparing = useLocation({
    select: (location) => location.hash === 'compare',
  })
  const search = useSearch({ from: '/pricing/' })
  const navigate = useNavigate({ from: '/pricing/' })
  const catalog = useCapabilityCatalog()
  const selected = catalog.find((item) => item.id === search.category)
  const [retrying, setRetrying] = useState(false)
  const [selectedModelName, setSelectedModelName] = useState<string | null>(
    null
  )

  const {
    models,
    vendors,
    groupRatio,
    usableGroup,
    endpointMap,
    autoGroups,
    modelOrder,
    isLoading,
    isFetching,
    error,
    refetch,
    priceRate,
    usdExchangeRate,
  } = usePricingData()

  const category = search.category
  const categoryModels = useMemo(
    () =>
      category
        ? (models || []).filter((model) => matchesCategory(model, category))
        : models || [],
    [models, category]
  )
  const {
    searchInput,
    sortBy,
    vendorFilter,
    groupFilter,
    quotaTypeFilter,
    endpointTypeFilter,
    tagFilter,
    tokenUnit,
    viewMode,
    showRechargePrice,
    setSearchInput,
    setSortBy,
    setVendorFilter,
    setGroupFilter,
    setQuotaTypeFilter,
    setEndpointTypeFilter,
    setTagFilter,
    setTokenUnit,
    setViewMode,
    setShowRechargePrice,
    filteredModels,
    hasActiveFilters,
    activeFilterCount,
    availableTags,
    clearFilters,
    clearSearch,
  } = useFilters(categoryModels, modelOrder)

  const handleModelClick = useCallback((modelName: string) => {
    setSelectedModelName(modelName)
  }, [])

  const selectedModel = useMemo(
    () =>
      selectedModelName
        ? (models || []).find(
            (model) => model.model_name === selectedModelName
          ) || null
        : null,
    [models, selectedModelName]
  )

  const availableGroups = useMemo(
    () =>
      Object.keys(usableGroup || {}).filter(
        (g) => !EXCLUDED_GROUPS.includes(g)
      ),
    [usableGroup]
  )

  const handleClearAll = useCallback(() => {
    if (search.category) {
      void navigate({ search: (prev) => ({ ...prev, category: undefined }) })
    }
    clearFilters()
    clearSearch()
  }, [clearFilters, clearSearch, navigate, search.category])

  const handleRetry = useCallback(async () => {
    setRetrying(true)
    try {
      await refetch()
    } finally {
      setRetrying(false)
    }
  }, [refetch])

  const hasRequestError = Boolean(error) || retrying

  const renderPricingContent = () => {
    if (filteredModels.length === 0) {
      return (
        <EmptyState
          catalogEmpty={!models?.length}
          searchQuery={searchInput}
          hasActiveFilters={hasActiveFilters || Boolean(selected)}
          onClearFilters={handleClearAll}
        />
      )
    }

    if (viewMode === VIEW_MODES.CARD) {
      return (
        <ModelCardGrid
          models={filteredModels}
          onModelClick={handleModelClick}
          priceRate={priceRate}
          usdExchangeRate={usdExchangeRate}
          tokenUnit={tokenUnit}
          showRechargePrice={showRechargePrice}
          selectedGroup={groupFilter}
        />
      )
    }

    return (
      <PricingTable
        models={filteredModels}
        priceRate={priceRate}
        usdExchangeRate={usdExchangeRate}
        tokenUnit={tokenUnit}
        showRechargePrice={showRechargePrice}
        selectedGroup={groupFilter}
        onModelClick={handleModelClick}
      />
    )
  }

  if (isLoading && !retrying) {
    return (
      <div
        id={comparing ? 'compare' : undefined}
        className='site-design-surface pricing-ui-trial'
      >
        <PublicLayout showMainContainer={false}>
          <div className='pricing-page-shell'>
            <LoadingSkeleton viewMode={viewMode} />
          </div>
        </PublicLayout>
      </div>
    )
  }

  if (comparing && !hasRequestError) {
    return (
      <div id='compare' className='site-design-surface pricing-ui-trial'>
        <PublicLayout showMainContainer={false}>
          <PageTransition className='pricing-page-shell'>
            <ModelComparison
              models={filteredModels}
              demo={import.meta.env.DEV && models.length === 0}
              group={groupFilter}
            />
          </PageTransition>
        </PublicLayout>
      </div>
    )
  }

  return (
    <div className='site-design-surface pricing-ui-trial'>
      <PublicLayout showMainContainer={false}>
        <PageTransition className='pricing-page-shell'>
          <header className='pricing-page-intro'>
            <div className='pricing-page-title'>
              <p className='pricing-eyebrow'>{t('Models on this platform')}</p>
              <h1>{t('Model marketplace')}</h1>
              <p className='pricing-page-description'>
                {t(
                  'Choose a model, review its price, and check the API details before you connect.'
                )}
              </p>
              {!hasRequestError && (
                <p className='pricing-model-count'>
                  <span aria-hidden='true' />
                  {t('This site currently has {{count}} models enabled', {
                    count: models?.length || 0,
                  })}
                </p>
              )}
              <div className='mt-4 flex flex-wrap gap-2'>
                {!hasRequestError &&
                  (filteredModels.length > 0 ||
                    (import.meta.env.DEV && !models.length)) && (
                    <Button
                      className='min-h-11'
                      render={
                        <Link to='/pricing' hash='compare' search={search} />
                      }
                    >
                      <Columns2 aria-hidden='true' />
                      {t('Compare models & costs')}
                    </Button>
                  )}
                <Button
                  className='min-h-11'
                  variant='outline'
                  render={<Link to='/examples' />}
                >
                  {t('Creative examples')}
                </Button>
              </div>
            </div>
            {selected ? (
              <aside className='flex items-center justify-center gap-4 rounded-xl border bg-white/70 px-4 py-2 text-slate-800'>
                <img
                  className='size-24 shrink-0 object-contain sm:size-32'
                  src={`/images/marketplace-${selected.id}.jpg`}
                  alt=''
                />
                <div>
                  <h2 className='font-semibold'>{selected.title}</h2>
                  <p className='mt-1 text-sm'>{selected.description}</p>
                </div>
              </aside>
            ) : (
              <aside
                className='pricing-reading-guide'
                aria-labelledby='pricing-guide-title'
              >
                <h2 id='pricing-guide-title'>{t('Before you connect')}</h2>
                <ul>
                  <li>
                    <Boxes aria-hidden='true' />
                    <div>
                      <h3>{t('Model capabilities')}</h3>
                      <p>{t('Check supported tasks and input types.')}</p>
                    </div>
                  </li>
                  <li>
                    <ReceiptText aria-hidden='true' />
                    <div>
                      <h3>{t('Model rates')}</h3>
                      <p>{t('Check the billing unit and account group.')}</p>
                    </div>
                  </li>
                  <li>
                    <Cable aria-hidden='true' />
                    <div>
                      <h3>{t('API reference')}</h3>
                      <p>
                        {t('Use the endpoint format listed for the model.')}
                      </p>
                    </div>
                  </li>
                </ul>
              </aside>
            )}
          </header>
          <nav
            aria-label={t('Model capabilities')}
            className='pricing-category-nav flex flex-wrap gap-2 pb-3'
          >
            {[{ id: undefined, label: t('All') }, ...catalog].map((item) => (
              <Link
                key={item.id || 'all'}
                to='/pricing'
                search={{ ...search, category: item.id }}
                activeOptions={{ exact: true, explicitUndefined: true }}
                className='rounded-lg border px-3 py-2 text-sm aria-[current=page]:border-blue-600 aria-[current=page]:text-blue-600'
              >
                {item.label}
              </Link>
            ))}
          </nav>
          {hasRequestError ? (
            <main
              className='pricing-results bg-card min-w-0 rounded-xl border p-6'
              aria-label={t('Model marketplace')}
              aria-busy={retrying || isFetching}
            >
              <ErrorState
                title={t('Model information could not be loaded')}
                description={t('Retry to load the latest models and pricing.')}
                action={
                  <Button
                    type='button'
                    variant='outline'
                    disabled={retrying || isFetching}
                    onClick={() => void handleRetry()}
                  >
                    {retrying || isFetching ? t('Retrying…') : t('Retry')}
                  </Button>
                }
              />
            </main>
          ) : (
            <>
              <div className='pricing-search-panel'>
                <div className='pricing-search-caption'>
                  <span>{t('Search models')}</span>
                </div>
                <SearchBar
                  value={searchInput}
                  onChange={setSearchInput}
                  onClear={clearSearch}
                  placeholder={t(
                    'Search model name, provider, endpoint, or tag...'
                  )}
                  className='pricing-model-search'
                />
              </div>
              <div className='pricing-catalog-layout'>
                <PricingSidebar
                  quotaTypeFilter={quotaTypeFilter}
                  endpointTypeFilter={endpointTypeFilter}
                  vendorFilter={vendorFilter}
                  groupFilter={groupFilter}
                  tagFilter={tagFilter}
                  onQuotaTypeChange={setQuotaTypeFilter}
                  onEndpointTypeChange={setEndpointTypeFilter}
                  onVendorChange={setVendorFilter}
                  onGroupChange={setGroupFilter}
                  onTagChange={setTagFilter}
                  vendors={vendors || []}
                  groups={availableGroups}
                  groupRatios={groupRatio}
                  tags={availableTags}
                  models={models || []}
                  hasActiveFilters={hasActiveFilters}
                  onClearFilters={clearFilters}
                  className='pricing-filter-panel hover-scrollbar sticky top-20 hidden max-h-[calc(100dvh-6rem)] self-start overflow-y-auto xl:block'
                />

                <main
                  className='pricing-results min-w-0 space-y-4'
                  aria-label={t('Model marketplace')}
                >
                  <PricingToolbar
                    filteredCount={filteredModels.length}
                    totalCount={models?.length}
                    sortBy={sortBy}
                    onSortChange={setSortBy}
                    tokenUnit={tokenUnit}
                    onTokenUnitChange={setTokenUnit}
                    showRechargePrice={showRechargePrice}
                    onRechargePriceChange={setShowRechargePrice}
                    viewMode={viewMode}
                    onViewModeChange={setViewMode}
                    quotaTypeFilter={quotaTypeFilter}
                    endpointTypeFilter={endpointTypeFilter}
                    vendorFilter={vendorFilter}
                    groupFilter={groupFilter}
                    tagFilter={tagFilter}
                    onQuotaTypeChange={setQuotaTypeFilter}
                    onEndpointTypeChange={setEndpointTypeFilter}
                    onVendorChange={setVendorFilter}
                    onGroupChange={setGroupFilter}
                    onTagChange={setTagFilter}
                    vendors={vendors || []}
                    groups={availableGroups}
                    groupRatios={groupRatio}
                    tags={availableTags}
                    models={models || []}
                    hasActiveFilters={hasActiveFilters}
                    activeFilterCount={activeFilterCount}
                    onClearFilters={clearFilters}
                  />

                  {renderPricingContent()}
                </main>
              </div>

              {selectedModel && (
                <ModelDetailsDrawer
                  open={Boolean(selectedModel)}
                  onOpenChange={(open) => {
                    if (!open) setSelectedModelName(null)
                  }}
                  model={selectedModel}
                  groupRatio={groupRatio || {}}
                  usableGroup={usableGroup || {}}
                  endpointMap={
                    (endpointMap as Record<
                      string,
                      { path?: string; method?: string }
                    >) || {}
                  }
                  autoGroups={autoGroups || []}
                  priceRate={priceRate ?? 1}
                  usdExchangeRate={usdExchangeRate ?? 1}
                  tokenUnit={tokenUnit}
                  showRechargePrice={showRechargePrice}
                />
              )}
            </>
          )}
        </PageTransition>
      </PublicLayout>
    </div>
  )
}
