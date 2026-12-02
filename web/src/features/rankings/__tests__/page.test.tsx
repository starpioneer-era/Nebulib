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
  it('shows the empty ranking sections when the server snapshot contains no usage', async () => {
    client.setQueryData(['rankings', 'week'], {
      success: true,
      data: emptySnapshot,
    })

    const view = await renderRankings()

    const main = within(await screen.findByRole('main'))
    expect(main.getAllByText('No history data available')).toHaveLength(2)
    expect(main.getByText('No models match the selected filters')).toBeVisible()
    expect(main.getByText('No vendor data available')).toBeVisible()
    expect(main.getByText('No notable climbers right now')).toBeVisible()
    expect(main.getByText('No notable drops right now')).toBeVisible()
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
