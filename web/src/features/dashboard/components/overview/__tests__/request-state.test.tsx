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
import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { api } from '@/lib/api'
import { useAuthStore } from '@/stores/auth-store'
import { useSystemConfigStore } from '@/stores/system-config-store'

import { OverviewDashboard } from '../overview-dashboard'

// Route latency widgets are unrelated to request availability.
vi.mock('../api-info-panel', () => ({ ApiInfoPanel: () => null }))

let client: QueryClient
let models: string[]
let catalog: { model_name: string; supported_endpoint_types?: string[] }[]
let keys: { id: number; name: string; key: string; status: number }[]
let blockedQuery: string | null
let blockedResponse: Promise<unknown> | null
let networkFailure: string | null
let businessFailure: string | null
const keyUrl = '/api/token/?p=1&size=10'
const modelUrl = '/api/user/models'
const catalogUrl = '/api/pricing'
const copyAction = /Copy ready-to-run curl|Copy request example/

function successfulResponse(url: string) {
  if (url === keyUrl) return { data: { success: true, data: { items: keys } } }
  if (url === modelUrl) return { data: { success: true, data: models } }
  return {
    data: {
      success: true,
      data: catalog,
      vendors: [],
      supported_endpoint: {
        openai: { path: '/v1/chat/completions', method: 'POST' },
      },
    },
  }
}

beforeEach(() => {
  window.localStorage.clear()
  window.localStorage.setItem(
    'dashboard_overview_setup_guide_expanded',
    'expanded'
  )
  useSystemConfigStore.setState(useSystemConfigStore.getInitialState(), true)
  useAuthStore
    .getState()
    .auth.setUser({ id: 1, username: 'test-user', role: 1 })
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  models = ['site-chat']
  catalog = [{ model_name: 'site-chat', supported_endpoint_types: ['openai'] }]
  keys = [{ id: 1, name: 'Test key', key: 'masked', status: 1 }]
  blockedQuery = null
  blockedResponse = null
  networkFailure = null
  businessFailure = null
  vi.spyOn(api, 'get').mockImplementation(async (url) => {
    if (url === blockedQuery && blockedResponse) return blockedResponse
    if (url === networkFailure) throw new Error('Temporary request failure')
    if (url === businessFailure) {
      return { data: { success: false, message: 'Temporary request failure' } }
    }
    if ([keyUrl, modelUrl, catalogUrl].includes(url)) {
      return successfulResponse(url)
    }
    if (url === '/api/status') {
      return {
        data: {
          success: true,
          data: {
            api_info_enabled: true,
            announcements_enabled: false,
            faq_enabled: false,
            uptime_kuma_enabled: false,
            api_info: [
              {
                route: 'API',
                url: 'https://gateway.example/v1',
                color: 'green',
              },
            ],
          },
        },
      }
    }
    if (url === '/api/data/self') return { data: { success: true, data: [] } }
    throw new Error(`Unexpected dashboard request: ${url}`)
  })
  vi.spyOn(api, 'post').mockRejectedValue(
    new Error('No credentials should be fetched without a click')
  )
})

afterEach(() => {
  cleanup()
  client.clear()
  useAuthStore.setState(useAuthStore.getInitialState(), true)
  useSystemConfigStore.setState(useSystemConfigStore.getInitialState(), true)
  window.localStorage.clear()
})

async function renderOverview() {
  const router = createRouter({
    routeTree: createRootRoute({ component: OverviewDashboard }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await router.load()
  return render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}

describe('overview request availability', () => {
  it.each([modelUrl, keyUrl, catalogUrl])(
    'does not invent a ready request while %s is loading',
    async (url) => {
      blockedQuery = url
      blockedResponse = new Promise(() => {})
      await renderOverview()
      expect(await screen.findByText('Loading request setup…')).toBeVisible()
      expect(
        screen.queryByRole('button', { name: copyAction })
      ).not.toBeInTheDocument()
      expect(screen.queryByText(/gpt-4o-mini/)).not.toBeInTheDocument()
      expect(api.post).not.toHaveBeenCalled()
    }
  )

  it.each([modelUrl, keyUrl, catalogUrl])(
    'offers retry after %s fails and restores a real example',
    async (url) => {
      networkFailure = url
      const user = userEvent.setup()
      await renderOverview()
      expect(
        await screen.findByText('Request setup could not be loaded')
      ).toBeVisible()
      expect(
        screen.queryByRole('button', { name: copyAction })
      ).not.toBeInTheDocument()
      networkFailure = null
      await user.click(screen.getByRole('button', { name: 'Retry' }))
      expect(
        await screen.findByRole('button', { name: 'Copy request example' })
      ).toBeVisible()
      expect(screen.getByText('site-chat')).toBeVisible()
      expect(api.post).not.toHaveBeenCalled()
    }
  )

  it.each([modelUrl, keyUrl, catalogUrl])(
    'treats success false from %s as a failure, not an empty success',
    async (url) => {
      businessFailure = url
      await renderOverview()
      expect(
        await screen.findByText('Request setup could not be loaded')
      ).toBeVisible()
      expect(
        screen.queryByRole('button', { name: copyAction })
      ).not.toBeInTheDocument()
      expect(
        screen.queryByText('No models are available for your account')
      ).not.toBeInTheDocument()
    }
  )

  it('shows an empty account model state after successful loading', async () => {
    models = []
    await renderOverview()
    expect(
      await screen.findByText('No models are available for your account')
    ).toBeVisible()
    expect(
      screen.queryByRole('button', { name: copyAction })
    ).not.toBeInTheDocument()
    expect(screen.queryByText('Loading')).not.toBeInTheDocument()
  })

  it.each([
    { endpoints: ['image-generation'] },
    { endpoints: ['openai-response'] },
    { endpoints: [] },
  ])(
    'does not create a chat request for unsupported or unknown endpoint metadata %j',
    async ({ endpoints }) => {
      catalog[0].supported_endpoint_types = endpoints
      await renderOverview()
      expect(
        await screen.findByText('No Chat Completions model is available')
      ).toBeVisible()
      expect(
        screen.queryByRole('button', { name: copyAction })
      ).not.toBeInTheDocument()
      expect(
        screen.getByRole('link', { name: 'View models and pricing' })
      ).toHaveAttribute('href', '/pricing')
    }
  )

  it('selects a chat-compatible model from the account list and displays long names in full', async () => {
    const longModel = `organization/${'long-model-'.repeat(12)}chat`
    models = ['image-model', longModel]
    catalog = [
      {
        model_name: 'image-model',
        supported_endpoint_types: ['image-generation'],
      },
      { model_name: longModel, supported_endpoint_types: ['openai'] },
      { model_name: 'catalog-only', supported_endpoint_types: ['openai'] },
    ]
    await renderOverview()
    expect(
      await screen.findByRole('button', { name: 'Copy request example' })
    ).toBeVisible()
    expect(screen.getByText(longModel)).toHaveClass('break-words')
    const command = screen.getByText(
      (text, element) => element?.tagName === 'CODE' && text.includes('"model"')
    )
    expect(command).toHaveTextContent(longModel)
    expect(command).not.toHaveTextContent('image-model')
    expect(command).not.toHaveTextContent('catalog-only')
    expect(api.post).not.toHaveBeenCalled()
  })

  it('fetches the key only after an explicit copy and never renders or persists it', async () => {
    const user = userEvent.setup()
    const syntheticKey = 'test-fixture-only-secret'
    vi.mocked(api.post).mockResolvedValue({
      data: { success: true, data: { key: syntheticKey } },
    })
    await renderOverview()
    const copy = await screen.findByRole('button', {
      name: 'Copy request example',
    })
    expect(api.post).not.toHaveBeenCalled()
    await user.click(copy)
    expect(api.post).toHaveBeenCalledExactlyOnceWith('/api/token/1/key')
    expect(await navigator.clipboard.readText()).toContain(
      `Bearer sk-${syntheticKey}`
    )
    expect(
      screen.queryByText(syntheticKey, { exact: false })
    ).not.toBeInTheDocument()
    expect(JSON.stringify(window.localStorage)).not.toContain(syntheticKey)
  })

  it('offers key management when the key query succeeds with no keys', async () => {
    keys = []
    await renderOverview()
    expect(
      await screen.findByText('No enabled API key is available')
    ).toBeVisible()
    expect(
      screen.getByRole('link', { name: 'Manage API keys' })
    ).toHaveAttribute('href', '/keys')
    expect(
      screen.queryByRole('button', { name: copyAction })
    ).not.toBeInTheDocument()
  })

  it('does not use disabled keys as a ready request', async () => {
    keys[0].status = 2
    await renderOverview()
    expect(
      await screen.findByText('No enabled API key is available')
    ).toBeVisible()
    expect(
      screen.queryByRole('button', { name: copyAction })
    ).not.toBeInTheDocument()
  })

  it.each([
    [modelUrl, ['dashboard', 'overview', 'user-models']],
    [keyUrl, ['dashboard', 'overview', 'api-keys']],
    [catalogUrl, ['pricing']],
  ])(
    'withdraws readiness after cached %s fails to refresh',
    async (url, queryKey) => {
      await renderOverview()
      expect(
        await screen.findByRole('button', { name: 'Copy request example' })
      ).toBeVisible()
      networkFailure = url as string
      await act(async () => {
        await client.invalidateQueries({ queryKey: queryKey as string[] })
      })
      expect(
        await screen.findByText('Request setup could not be loaded')
      ).toBeVisible()
      expect(
        screen.queryByRole('button', { name: copyAction })
      ).not.toBeInTheDocument()
    }
  )

  it('disables retry while the retry is still pending', async () => {
    networkFailure = modelUrl
    const user = userEvent.setup()
    await renderOverview()
    const retry = await screen.findByRole('button', { name: 'Retry' })
    let resolveRetry!: (value: unknown) => void
    blockedQuery = modelUrl
    blockedResponse = new Promise((resolve) => {
      resolveRetry = resolve
    })
    await user.click(retry)
    expect(screen.getByRole('button', { name: 'Retry' })).toBeDisabled()
    expect(
      screen.queryByRole('button', { name: copyAction })
    ).not.toBeInTheDocument()
    await act(async () => {
      resolveRetry(successfulResponse(modelUrl))
    })
    expect(
      await screen.findByRole('button', { name: 'Copy request example' })
    ).toBeVisible()
  })

  it('describes a configured API address without claiming online health', async () => {
    await renderOverview()
    await screen.findByRole('button', { name: 'Copy request example' })
    expect(screen.getByText('API address')).toBeVisible()
    expect(screen.getByText('Configured')).toBeVisible()
    expect(screen.queryByText('Online')).not.toBeInTheDocument()
    expect(screen.queryByText('Secured')).not.toBeInTheDocument()
  })
})
