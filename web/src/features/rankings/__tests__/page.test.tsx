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
  RouterProvider,
} from '@tanstack/react-router'
import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { ThemeProvider } from '@/context/theme-provider'
import { api } from '@/lib/api'
import { THEME_STORAGE_KEYS } from '@/lib/theme-storage'

import { Rankings } from '../index'
import type { RankingsSnapshot } from '../types'

// VChart's browser canvas implementation is outside this page-state test.
vi.mock('@visactor/react-vchart', () => ({ VChart: () => null }))
vi.mock('@visactor/vchart', () => ({
  ThemeManager: { setCurrentTheme: vi.fn() },
}))

const emptySnapshot: RankingsSnapshot = {
  models: [],
  vendors: [],
  top_movers: [],
  top_droppers: [],
  models_history: { points: [], models: [], buckets: 0 },
  vendor_share_history: { points: [], vendors: [], buckets: 0 },
}

let client: QueryClient

beforeEach(() => {
  localStorage.clear()
  localStorage.setItem(THEME_STORAGE_KEYS.mode, 'light')
  client = new QueryClient({
    defaultOptions: {
      queries: { enabled: false, retry: false, gcTime: Infinity },
    },
  })
  vi.spyOn(api, 'get').mockRejectedValue(
    new Error('Unexpected network request in rankings page test')
  )
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
})

afterEach(() => {
  cleanup()
  client.clear()
  localStorage.clear()
  document.documentElement.classList.remove('light', 'dark')
  vi.restoreAllMocks()
})

async function renderRankings() {
  const root = createRootRoute()
  const rankings = createRoute({
    getParentRoute: () => root,
    path: '/rankings/',
    component: Rankings,
  })
  const router = createRouter({
    routeTree: root.addChildren([rankings]),
    history: createMemoryHistory({ initialEntries: ['/rankings/'] }),
  })
  await router.load()
  return render(
    <ThemeProvider defaultTheme='light'>
      <QueryClientProvider client={client}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </ThemeProvider>
  )
}

describe('rankings page', () => {
  it('summarizes an empty period once and offers model selection by task', async () => {
    client.setQueryData(['rankings', 'week'], {
      success: true,
      data: emptySnapshot,
    })

    const view = await renderRankings()

    const main = within(await screen.findByRole('main'))
    const links = within(
      main.getByRole('navigation', { name: 'Model capabilities' })
    )
    expect(links.getByRole('link', { name: 'Images' })).toHaveAttribute(
      'href',
      '/pricing?category=images'
    )
    expect(
      links.getByRole('link', { name: 'Compare models & costs' })
    ).toHaveAttribute('href', '/pricing')
    expect(links.getAllByRole('link')).toHaveLength(5)
    expect(main.getByText('No history data available')).toBeVisible()
    expect(main.getByText(/Try another time period/)).toBeVisible()
    expect(main.queryByText('Token share')).toBeNull()
    expect(main.queryByText('No vendor data available')).not.toBeInTheDocument()
    expect(main.getByRole('tab', { name: 'Week' })).toHaveAttribute(
      'aria-selected',
      'true'
    )
    expect(main.queryByText('Unable to load rankings')).not.toBeInTheDocument()
    expect(api.get).not.toHaveBeenCalled()
    expect(localStorage.getItem(THEME_STORAGE_KEYS.mode)).toBe('light')
    expect(document.documentElement).toHaveClass('light')
    expect(document.documentElement).not.toHaveClass('dark')

    view.unmount()

    expect(localStorage.getItem(THEME_STORAGE_KEYS.mode)).toBe('light')
    expect(document.documentElement).toHaveClass('light')
    expect(document.documentElement).not.toHaveClass('dark')
  })

  it('shows the actual token share without rescaling it to the top result', async () => {
    client.setQueryData(['rankings', 'week'], {
      success: true,
      data: {
        ...emptySnapshot,
        models: [
          {
            rank: 1,
            model_name: 'test-model',
            vendor: 'North',
            category: 'all',
            total_tokens: 380,
            share: 0.38,
            growth_pct: 12,
          },
        ],
        vendors: [
          {
            rank: 1,
            vendor: 'North',
            total_tokens: 450,
            share: 0.45,
            growth_pct: 5,
            models_count: 2,
            top_model: 'test-model',
          },
        ],
      } satisfies RankingsSnapshot,
    })
    const view = await renderRankings()
    const main = within(await screen.findByRole('main'))
    expect(main.getByText('38.0%')).toBeVisible()
    expect(main.getByText('45.0%')).toBeVisible()
    expect(main.queryByText(/Try another time period/)).toBeNull()
    view.unmount()
  })

  it('keeps the ranking sections for a partial snapshot with just one mover', async () => {
    client.setQueryData(['rankings', 'week'], {
      success: true,
      data: {
        ...emptySnapshot,
        top_movers: [
          {
            model_name: 'test-mover',
            vendor: 'test-vendor',
            rank_delta: 1,
            current_rank: 2,
            growth_pct: 1,
          },
        ],
      } satisfies RankingsSnapshot,
    })
    await renderRankings()
    const main = within(await screen.findByRole('main'))
    expect(main.getByRole('link', { name: 'test-mover' })).toBeVisible()
    expect(main.getAllByText('No history data available')).toHaveLength(2)
    expect(main.getByText('No models match the selected filters')).toBeVisible()
    expect(main.getByText('No vendor data available')).toBeVisible()
    expect(main.getByText('No notable drops right now')).toBeVisible()
    expect(
      main.queryByRole('navigation', { name: 'Model capabilities' })
    ).not.toBeInTheDocument()
  })

  it('preserves the query error message without presenting a failed request as empty rankings', async () => {
    client
      .getQueryCache()
      .build(client, {
        queryKey: ['rankings', 'week'],
      })
      .setState({
        status: 'error',
        fetchStatus: 'idle',
        error: new Error('Rankings are temporarily unavailable'),
      })

    await renderRankings()

    const main = within(await screen.findByRole('main'))
    expect(main.getByText('Unable to load rankings')).toBeVisible()
    expect(main.getByText('Rankings are temporarily unavailable')).toBeVisible()
    expect(
      main.queryByText('No history data available')
    ).not.toBeInTheDocument()
    expect(main.queryByText('No vendor data available')).not.toBeInTheDocument()
    expect(api.get).not.toHaveBeenCalled()
  })
})
