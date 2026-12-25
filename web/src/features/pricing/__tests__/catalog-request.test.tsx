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
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { api } from '@/lib/api'
import { statusQueryOptions } from '@/lib/status-query'
import { useAuthStore } from '@/stores/auth-store'
import { useSystemConfigStore } from '@/stores/system-config-store'

import { Pricing } from '../index'
import { defaultUsage, estimateCost } from '../lib/estimate'
import type { PricingData } from '../types'

// The chart canvas is outside this catalog request-state test.
vi.mock('@visactor/react-vchart', () => ({ VChart: () => null }))

const availableCatalog: PricingData = {
  success: true,
  data: [
    {
      id: 1,
      model_name: 'available-chat-model',
      quota_type: 0,
      model_ratio: 1,
      completion_ratio: 1,
      enable_groups: ['default'],
      supported_endpoint_types: ['openai'],
    },
  ],
  vendors: [],
  group_ratio: { default: 1 },
  usable_group: { default: { desc: 'Default', ratio: 1 } },
  supported_endpoint: {},
  auto_groups: [],
}

let client: QueryClient
const loadPricing = vi.fn<() => Promise<PricingData>>()

beforeEach(() => {
  window.localStorage.clear()
  useAuthStore.setState(useAuthStore.getInitialState(), true)
  useSystemConfigStore.setState(
    {
      ...useSystemConfigStore.getInitialState(),
      loading: false,
    },
    true
  )
  client = new QueryClient({
    defaultOptions: { queries: { enabled: false, retry: false } },
  })
  client.setQueryData(statusQueryOptions.queryKey, {})
  client.setQueryData(['notice'], { success: true, data: '' })
  loadPricing.mockReset().mockResolvedValue(availableCatalog)
  vi.spyOn(api, 'get').mockImplementation(async (url) => {
    if (url === '/api/pricing') return { data: await loadPricing() }
    throw new Error(`Unexpected test request: ${url}`)
  })
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})

afterEach(() => {
  client.clear()
  useAuthStore.setState(useAuthStore.getInitialState(), true)
  useSystemConfigStore.setState(useSystemConfigStore.getInitialState(), true)
  window.localStorage.clear()
})

async function renderCatalog(initialEntry = '/pricing') {
  const rootRoute = createRootRoute({ component: Outlet })
  const pricingRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/pricing',
    component: Outlet,
  })
  const catalogRoute = createRoute({
    getParentRoute: () => pricingRoute,
    path: '/',
    component: Pricing,
  })
  const router = createRouter({
    routeTree: rootRoute.addChildren([
      pricingRoute.addChildren([catalogRoute]),
    ]),
    history: createMemoryHistory({ initialEntries: [initialEntry] }),
  })
  await router.load()
  return render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}

describe('model catalog request states', () => {
  it('marks exactly one current category on entry, filtering and reset', async () => {
    const user = userEvent.setup()
    await renderCatalog()
    const nav = within(
      await screen.findByRole('navigation', { name: 'Model capabilities' })
    )
    const current = () => nav.getByRole('link', { current: 'page' })
    const artwork = () =>
      document.querySelector('.catalog-art[aria-hidden="true"]')
    const descriptions = () =>
      document.querySelectorAll(
        '.pricing-page-description > [aria-hidden="false"]'
      )
    expect(descriptions()).toHaveLength(1)
    expect(current()).toHaveTextContent('All')
    expect(artwork()).toBeEmptyDOMElement()
    await user.click(nav.getByRole('link', { name: 'Images' }))
    await waitFor(() => expect(current()).toHaveTextContent('Images'))
    expect(artwork()?.querySelector('.model-sun')).toBeInTheDocument()
    expect(descriptions()).toHaveLength(1)
    expect(descriptions()[0]).toHaveTextContent('Image generation and editing')
    await user.click(nav.getByRole('link', { name: 'All' }))
    await waitFor(() => expect(current()).toHaveTextContent('All'))
    expect(artwork()).toBeEmptyDOMElement()
  })

  it('bookmarks catalog models and opens the last visited model from the catalog', async () => {
    const user = userEvent.setup()
    await renderCatalog()
    const bookmark = await screen.findByRole('button', {
      name: 'Bookmark available-chat-model',
    })
    await user.click(bookmark)
    expect(bookmark).toHaveAttribute('aria-pressed', 'true')
    await user.click(screen.getByRole('button', { name: 'Bookmarked models' }))
    await user.click(
      screen.getByRole('button', { name: 'available-chat-model' })
    )
    expect(await screen.findByRole('dialog')).toBeVisible()
    await user.keyboard('{Escape}')
    await user.click(
      await screen.findByRole('button', { name: 'Recently viewed' })
    )
    expect(
      screen.getByRole('button', { name: 'available-chat-model' })
    ).toBeEnabled()
    await user.click(screen.getByRole('button', { name: 'Clear' }))
    expect(screen.queryByRole('button', { name: 'Recently viewed' })).toBeNull()
    await user.click(bookmark)
    expect(
      screen.queryByRole('button', { name: 'Bookmarked models' })
    ).toBeNull()
  })

  it('shows a retryable error instead of an empty catalog after a network failure', async () => {
    loadPricing.mockRejectedValue(new Error('Network unavailable'))
    await renderCatalog()

    expect(
      await screen.findByText('Model information could not be loaded')
    ).toBeVisible()
    expect(screen.getByRole('button', { name: 'Retry' })).toBeEnabled()
    expect(
      screen.queryByText('No models are listed yet.')
    ).not.toBeInTheDocument()
    expect(
      screen.queryByText('This site currently has 0 models enabled')
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('textbox', { name: 'Search models' })
    ).not.toBeInTheDocument()
  })

  it('treats a rejected server result as an error even when HTTP succeeded', async () => {
    loadPricing.mockResolvedValue({
      ...availableCatalog,
      success: false,
      data: [],
      message: 'Catalog unavailable',
    })
    await renderCatalog()

    expect(
      await screen.findByText('Model information could not be loaded')
    ).toBeVisible()
    expect(
      screen.queryByText('No models are listed yet.')
    ).not.toBeInTheDocument()
  })

  it('disables retry during a pending request and restores the catalog after success', async () => {
    const user = userEvent.setup()
    loadPricing.mockRejectedValueOnce(new Error('Network unavailable'))
    await renderCatalog()
    const retry = await screen.findByRole('button', { name: 'Retry' })
    let finishRetry!: (data: PricingData) => void
    loadPricing.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finishRetry = resolve
        })
    )

    retry.focus()
    await user.keyboard('{Enter}')
    expect(
      await screen.findByRole('button', { name: 'Retrying…' })
    ).toBeDisabled()
    expect(
      screen.queryByText('No models are listed yet.')
    ).not.toBeInTheDocument()
    await act(async () => {
      finishRetry(availableCatalog)
    })

    expect(
      await screen.findByText('This site currently has 1 models enabled')
    ).toBeVisible()
    expect(screen.getByText('available-chat-model')).toBeVisible()
    expect(
      screen.queryByText('Model information could not be loaded')
    ).not.toBeInTheDocument()
  })

  it('shows the true empty catalog only after a successful empty response', async () => {
    loadPricing.mockResolvedValue({ ...availableCatalog, data: [] })
    await renderCatalog()

    expect(await screen.findByText('No models are listed yet.')).toBeVisible()
    expect(
      screen.queryByRole('link', { name: 'Compare models & costs' })
    ).toBeNull()
    expect(screen.queryByRole('textbox', { name: 'Search models' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Refresh' })).toBeEnabled()
    expect(screen.getByRole('link', { name: 'API setup' })).toHaveAttribute(
      'href',
      '/docs#api-setup'
    )
    expect(screen.getByRole('link', { name: 'Client setup' })).toHaveAttribute(
      'href',
      '/docs#clients'
    )
    expect(
      screen.getByText('This site currently has 0 models enabled')
    ).toBeVisible()
    expect(
      screen.queryByRole('button', { name: 'Retry' })
    ).not.toBeInTheDocument()
  })

  it('does not present cached model information as current after a failed refresh', async () => {
    const user = userEvent.setup()
    client.setQueryData(['pricing'], availableCatalog)
    await renderCatalog()
    const search = await screen.findByRole('textbox', { name: 'Search models' })
    await user.type(search, 'available-chat')
    loadPricing.mockRejectedValueOnce(new Error('Network unavailable'))

    await act(async () => {
      await client.invalidateQueries({ queryKey: ['pricing'] })
    })
    expect(
      await screen.findByText('Model information could not be loaded')
    ).toBeVisible()
    expect(screen.queryByText('available-chat-model')).not.toBeInTheDocument()
    expect(
      screen.queryByText('This site currently has 1 models enabled')
    ).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Retry' }))
    await waitFor(() =>
      expect(
        screen.getByRole('textbox', { name: 'Search models' })
      ).toHaveValue('available-chat')
    )
    expect(screen.getByText('available-chat-model')).toBeVisible()
  })
})

describe('model comparison', () => {
  const model = availableCatalog.data[0]
  it('applies the catalog group rate once and respects zero rates', () => {
    const grouped = {
      ...model,
      completion_ratio: 2,
      enable_groups: ['standard', 'trial'],
      group_ratio: { standard: 0.5, trial: 0 },
    }
    expect(estimateCost(grouped, defaultUsage)).toEqual({
      daily: 0,
      monthly: 0,
    })
    expect(estimateCost(grouped, defaultUsage, 'standard').monthly).toBeCloseTo(
      63
    )
  })
  it('does not price token usage for flat requests', () => {
    const flat = { ...model, quota_type: 1, model_price: 0.02 }
    expect(estimateCost(flat, { ...defaultUsage, input: '' })).toEqual({
      daily: 20,
      monthly: 600,
    })
    expect(
      estimateCost({ ...flat, model_price: undefined }, defaultUsage).error
    ).toBe('missing')
  })
  it('suppresses misleading or impossible totals', () => {
    for (const requests of ['', '-1', '1.2', 'Infinity', '1e6', '1000000000']) {
      expect(estimateCost(model, { ...defaultUsage, requests }).error).toBe(
        'invalid'
      )
    }
    expect(
      estimateCost({ ...model, billing_mode: 'tiered_expr' }, defaultUsage)
        .error
    ).toBe('variable')
    expect(
      estimateCost({ ...model, completion_ratio: Number.NaN }, defaultUsage)
        .error
    ).toBe('missing')
    expect(
      estimateCost({ ...model, context_length: 1200 }, defaultUsage).error
    ).toBe('limit')
    expect(
      estimateCost({ ...model, max_output_tokens: 799 }, defaultUsage).error
    ).toBe('limit')
  })
  it('shares usage across the selected models and supports adding a third', async () => {
    const user = userEvent.setup()
    loadPricing.mockResolvedValue({
      ...availableCatalog,
      data: [
        model,
        {
          ...model,
          id: 2,
          model_name: 'flat',
          quota_type: 1,
          model_price: 0.02,
        },
        { ...model, id: 3, model_name: 'third' },
      ],
    })
    await renderCatalog('/pricing#compare')
    const requests = await screen.findByLabelText('Daily requests')
    expect(screen.getAllByRole('article')).toHaveLength(2)
    expect(
      screen.getByText(/\$78(\.00)?$/, { selector: 'strong' })
    ).toBeVisible()
    await user.clear(requests)
    expect(screen.getByRole('alert')).toBeVisible()
    await user.type(requests, '100')
    expect(
      screen.getByText(/\$60(\.00)?$/, { selector: 'strong' })
    ).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Add a model' }))
    expect(screen.getAllByRole('article')).toHaveLength(3)
    await user.click(screen.getByRole('button', { name: 'Remove third' }))
    await user.click(screen.getByRole('button', { name: 'Reset usage' }))
    expect(requests).toHaveValue('1000')
    expect(screen.getAllByRole('article')).toHaveLength(2)
  })
})
