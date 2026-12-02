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
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { api } from '@/lib/api'
import { statusQueryOptions } from '@/lib/status-query'
import { useAuthStore } from '@/stores/auth-store'
import { useSystemConfigStore } from '@/stores/system-config-store'

import { ModelDetails } from '../components/model-details'
import type { PricingData } from '../types'

// The chart canvas is outside this model detail request-state test.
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

async function renderDetails(initialEntry = '/pricing/available-chat-model') {
  const root = createRootRoute({ component: Outlet })
  const pricing = createRoute({
    getParentRoute: () => root,
    path: '/pricing',
    component: Outlet,
  })
  const details = createRoute({
    getParentRoute: () => pricing,
    path: '$modelId',
    component: Outlet,
  })
  const detailsIndex = createRoute({
    getParentRoute: () => details,
    path: '/',
    validateSearch: (search: Record<string, unknown>) => search,
    component: ModelDetails,
  })
  const catalogIndex = createRoute({
    getParentRoute: () => pricing,
    path: '/',
    component: () => <h1>Catalog</h1>,
  })
  const history = createMemoryHistory({ initialEntries: [initialEntry] })
  const router = createRouter({
    routeTree: root.addChildren([
      pricing.addChildren([catalogIndex, details.addChildren([detailsIndex])]),
    ]),
    history,
  })
  await router.load()
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
  return history
}

describe('model detail request states', () => {
  it.each(['network', 'business'])(
    'shows a retryable failure rather than a missing model after a %s error, then recovers',
    async (kind) => {
      if (kind === 'network') {
        loadPricing.mockRejectedValue(new Error('Network unavailable'))
      } else {
        loadPricing.mockResolvedValue({
          ...availableCatalog,
          success: false,
          data: [],
          message: 'Catalog unavailable',
        })
      }
      const user = userEvent.setup()
      await renderDetails()
      expect(
        await screen.findByText('Model information could not be loaded')
      ).toBeVisible()
      expect(screen.queryByText('Model not found')).not.toBeInTheDocument()
      loadPricing.mockResolvedValue(availableCatalog)
      await user.click(screen.getByRole('button', { name: 'Retry' }))
      expect(
        await screen.findByRole('heading', { name: 'available-chat-model' })
      ).toBeVisible()
      expect(
        screen.queryByText('Model information could not be loaded')
      ).not.toBeInTheDocument()
    }
  )

  it('keeps retry disabled while loading and avoids repeat requests', async () => {
    loadPricing.mockRejectedValueOnce(new Error('Network unavailable'))
    const user = userEvent.setup()
    await renderDetails()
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
    const pending = screen.getByRole('button', { name: 'Retrying…' })
    expect(pending).toBeDisabled()
    expect(screen.queryByText('Model not found')).not.toBeInTheDocument()
    await user.click(pending)
    expect(loadPricing).toHaveBeenCalledTimes(2)
    await act(async () => {
      finishRetry(availableCatalog)
    })
    expect(
      await screen.findByRole('heading', { name: 'available-chat-model' })
    ).toBeVisible()
  })

  it('shows a genuinely missing model only after successfully loading the catalog', async () => {
    await renderDetails('/pricing/missing-model')
    expect(await screen.findByText('Model not found')).toBeVisible()
    expect(
      screen.queryByText('Model information could not be loaded')
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Retry' })
    ).not.toBeInTheDocument()
  })

  it.each(['error', 'missing', 'success'])(
    'preserves catalog search options when returning from the %s state',
    async (state) => {
      if (state === 'error') {
        loadPricing.mockRejectedValue(new Error('Network unavailable'))
      }
      const model =
        state === 'missing' ? 'missing-model' : 'available-chat-model'
      const user = userEvent.setup()
      const history = await renderDetails(
        `/pricing/${model}?search=available&group=default&view=table&tokenUnit=K&rechargePrice=true`
      )
      const name = state === 'success' ? 'Back' : 'Back to Models'
      await user.click(await screen.findByRole('button', { name }))
      await waitFor(() => expect(history.location.pathname).toBe('/pricing'))
      const query = new URLSearchParams(history.location.search)
      expect(query.get('search')).toBe('available')
      expect(query.get('group')).toBe('default')
      expect(query.get('view')).toBe('table')
      expect(query.get('tokenUnit')).toBe('K')
      expect(query.get('rechargePrice')).toBe('true')
    }
  )

  it('hides stale detail content when a cached catalog refresh fails', async () => {
    client.setQueryData(['pricing'], availableCatalog)
    await renderDetails()
    expect(
      await screen.findByRole('heading', { name: 'available-chat-model' })
    ).toBeVisible()
    loadPricing.mockRejectedValue(new Error('Network unavailable'))
    await act(async () => {
      await client.invalidateQueries({ queryKey: ['pricing'] })
    })
    expect(
      await screen.findByText('Model information could not be loaded')
    ).toBeVisible()
    expect(
      screen.queryByRole('heading', { name: 'available-chat-model' })
    ).not.toBeInTheDocument()
    expect(screen.queryByText('Model not found')).not.toBeInTheDocument()
  })

  it('does not show a missing model or an error while the first request is pending', async () => {
    loadPricing.mockImplementationOnce(() => new Promise(() => {}))
    await renderDetails()
    expect(screen.queryByText('Model not found')).not.toBeInTheDocument()
    expect(
      screen.queryByText('Model information could not be loaded')
    ).not.toBeInTheDocument()
  })
})

describe('model detail tabs', () => {
  it('allows complete mobile tab labels to wrap while retaining the desktop presentation', async () => {
    await renderDetails()
    const overview = await screen.findByRole('tab', { name: 'Overview' })

    for (const label of ['Overview', 'Performance', 'API']) {
      const tab = screen.getByRole('tab', { name: label })
      expect(tab).toHaveClass('h-auto', 'min-h-8', 'px-1', 'whitespace-normal')
      expect(tab).toHaveClass('sm:h-8', 'sm:px-3', 'sm:whitespace-nowrap')
      expect(
        screen.getByText(label, { selector: '[role="tab"] span' })
      ).toHaveClass('min-w-0', 'break-words', 'sm:truncate')
      expect(tab.querySelector('svg')).toHaveClass('hidden', 'sm:block')
    }
    expect(overview).toHaveAttribute('aria-selected', 'true')
  })

  it('keeps the resized tabs keyboard accessible and selects the requested panel', async () => {
    const user = userEvent.setup()
    await renderDetails()
    const overview = await screen.findByRole('tab', { name: 'Overview' })
    overview.focus()
    await user.keyboard('{End}{Enter}')

    expect(screen.getByRole('tab', { name: 'API' })).toHaveFocus()
    expect(screen.getByRole('tab', { name: 'API' })).toHaveAttribute(
      'aria-selected',
      'true'
    )
    expect(screen.getByRole('tabpanel', { name: 'API' })).toBeVisible()
  })
})
