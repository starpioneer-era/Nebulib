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
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { PricingData, PricingModel } from '@/features/pricing/types'
import { api } from '@/lib/api'
import { STATUS_QUERY_KEY } from '@/lib/status-query'
import { useAuthStore } from '@/stores/auth-store'

import { ModelCatalog } from '../components/sections/model-catalog'

const models: PricingModel[] = [
  {
    id: 1,
    model_name: 'catalog-chat',
    quota_type: 0,
    model_ratio: 1,
    completion_ratio: 2,
    enable_groups: ['default'],
    vendor_id: 1,
    supported_endpoint_types: ['openai'],
  },
  {
    id: 2,
    model_name: 'catalog-image',
    quota_type: 1,
    model_ratio: 1,
    completion_ratio: 1,
    enable_groups: ['default'],
    supported_endpoint_types: ['image-generation'],
  },
  {
    id: 3,
    model_name: 'catalog-embedding',
    quota_type: 0,
    model_ratio: 1,
    completion_ratio: 1,
    enable_groups: ['default'],
    supported_endpoint_types: ['embeddings'],
  },
  {
    id: 4,
    model_name: 'catalog-custom',
    quota_type: 0,
    model_ratio: 1,
    completion_ratio: 1,
    enable_groups: ['default'],
  },
  {
    id: 5,
    model_name: 'catalog-fifth',
    quota_type: 0,
    model_ratio: 1,
    completion_ratio: 1,
    enable_groups: ['default'],
  },
]
const pricing: PricingData = {
  success: true,
  data: models,
  vendors: [{ id: 1, name: 'Configured provider' }],
  group_ratio: { default: 1 },
  usable_group: { default: { desc: 'Default', ratio: 1 } },
  supported_endpoint: {},
  auto_groups: [],
}

let queryClient: QueryClient

beforeEach(() => {
  queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  })
  queryClient.setQueryData(STATUS_QUERY_KEY, {})
  useAuthStore.getState().auth.setUser(null)
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})

afterEach(() => {
  queryClient.clear()
  useAuthStore.getState().auth.setUser(null)
})

async function renderCatalog(embedded = false) {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => <ModelCatalog embedded={embedded} />,
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await router.load()
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
  await screen.findByRole('heading', {
    name: embedded ? 'Models on this platform' : 'Models & pricing',
  })
}

describe.each([false, true])(
  'homepage model catalog embedded=%s',
  (embedded) => {
    it('shows at most four server-listed models and links to their pricing catalog', async () => {
      vi.spyOn(api, 'get').mockResolvedValue({ data: pricing })
      await renderCatalog(embedded)

      await screen.findByRole('heading', { name: 'catalog-chat' })
      expect(
        screen.getAllByRole('heading', { level: embedded ? 4 : 3 })
      ).toHaveLength(4)
      expect(screen.queryByText('catalog-fifth')).not.toBeInTheDocument()
      expect(screen.getByText('Configured provider')).toBeVisible()
      expect(screen.getByText('Chat')).toBeVisible()
      const custom = screen.getByRole('article', { name: 'catalog-custom' })
      expect(within(custom).queryByText('Chat')).not.toBeInTheDocument()
      expect(within(custom).getByRole('link')).toHaveAttribute(
        'href',
        '/pricing'
      )
      expect(
        screen.getByRole('button', { name: 'Models & pricing' })
      ).toHaveAttribute('href', '/pricing')
    })

    it('shows an empty catalog message instead of example models when the server lists none', async () => {
      vi.spyOn(api, 'get').mockResolvedValue({ data: { ...pricing, data: [] } })
      await renderCatalog(embedded)
      expect(await screen.findByText('No models are listed yet.')).toBeVisible()
      expect(screen.queryByRole('article')).not.toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: 'Models & pricing' })
      ).toHaveAttribute('href', '/pricing')
    })

    it('shows loading until the catalog request resolves', async () => {
      let resolveRequest!: (value: { data: PricingData }) => void
      vi.spyOn(api, 'get').mockImplementation(
        () =>
          new Promise((resolve) => {
            resolveRequest = resolve
          })
      )
      await renderCatalog(embedded)
      expect(screen.getByText('Loading the model catalog...')).toBeVisible()
      expect(screen.queryByRole('article')).not.toBeInTheDocument()
      await act(async () => resolveRequest({ data: pricing }))
      expect(
        await screen.findByRole('heading', { name: 'catalog-chat' })
      ).toBeVisible()
      expect(
        screen.queryByText('Loading the model catalog...')
      ).not.toBeInTheDocument()
    })

    it('retries a failed catalog request and replaces the error with models', async () => {
      const user = userEvent.setup()
      vi.spyOn(api, 'get')
        .mockResolvedValueOnce({
          data: { success: false, message: 'Catalog unavailable' },
        })
        .mockResolvedValueOnce({ data: pricing })
      await renderCatalog(embedded)
      expect(
        await screen.findByText('The model catalog could not be loaded.')
      ).toBeVisible()
      expect(screen.getAllByRole('button', { name: 'Retry' })).toHaveLength(1)
      await user.click(screen.getByRole('button', { name: 'Retry' }))
      expect(
        await screen.findByRole('heading', { name: 'catalog-chat' })
      ).toBeVisible()
      expect(
        screen.queryByText('The model catalog could not be loaded.')
      ).not.toBeInTheDocument()
    })

    it.each([
      {
        access: { enabled: false, requireAuth: false },
        message: 'Model listings are not available.',
      },
      {
        access: { enabled: true, requireAuth: true },
        message: 'Sign in to view the model catalog.',
      },
    ])(
      'does not request or reveal cached models when catalog access is $message',
      async ({ access, message }) => {
        const get = vi.spyOn(api, 'get')
        queryClient.setQueryData(STATUS_QUERY_KEY, {
          HeaderNavModules: { pricing: access },
        })
        queryClient.setQueryData(['pricing'], pricing)
        await renderCatalog(embedded)
        expect(await screen.findByText(message)).toBeVisible()
        expect(screen.queryByRole('article')).not.toBeInTheDocument()
        expect(get).not.toHaveBeenCalled()
      }
    )
  }
)
