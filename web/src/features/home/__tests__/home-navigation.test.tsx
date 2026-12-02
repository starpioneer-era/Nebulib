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
import { render, screen, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import { SiteStyleProvider } from '@/context/site-style-provider'
import { STATUS_QUERY_KEY } from '@/lib/status-query'

import { Home } from '../index'

vi.mock('../api', () => ({
  getHomePageContent: vi.fn(async () => ({ success: true, data: '' })),
}))

let client: QueryClient
afterEach(() => {
  client?.clear()
  localStorage.clear()
})

it('uses one shared header navigation above the hero with Home selected', async () => {
  localStorage.clear()
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  client = new QueryClient({
    defaultOptions: { queries: { enabled: false, retry: false } },
  })
  client.setQueryData(STATUS_QUERY_KEY, {})
  client.setQueryData(['notice'], { success: true, data: '' })
  const router = createRouter({
    routeTree: createRootRoute({ component: Home }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await router.load()
  render(
    <QueryClientProvider client={client}>
      <SiteStyleProvider defaultStyle='professional'>
        <RouterProvider router={router} />
      </SiteStyleProvider>
    </QueryClientProvider>
  )
  const heading = await screen.findByRole('heading', { level: 1 })
  const nav = screen.getByRole('navigation', { name: 'Platform navigation' })
  expect(nav).toBeVisible()
  expect(
    screen.getAllByRole('navigation', { name: 'Platform navigation' })
  ).toHaveLength(1)
  expect(
    within(nav).getByRole('link', { name: 'Home', current: 'page' })
  ).toHaveAttribute('href', '/')
  expect(
    within(nav).getByRole('link', { name: 'Model marketplace' })
  ).toHaveAttribute('href', '/pricing')
  expect(within(nav).getByRole('link', { name: 'Docs' })).toHaveAttribute(
    'href',
    '/docs'
  )
  expect(within(nav).getByRole('link', { name: 'Console' })).toHaveAttribute(
    'href',
    '/dashboard'
  )
  expect(
    within(nav).getByRole('link', { name: 'Model marketplace' })
  ).not.toHaveAttribute('aria-current')
  expect(within(nav).getByRole('link', { name: 'Docs' })).not.toHaveAttribute(
    'aria-current'
  )
  expect(
    within(nav).queryByRole('link', { name: 'Recharge' })
  ).not.toBeInTheDocument()
  expect(
    nav.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING
  ).toBeTruthy()
})
