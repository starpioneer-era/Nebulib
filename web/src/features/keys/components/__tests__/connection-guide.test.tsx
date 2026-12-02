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
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { api } from '@/lib/api'
import { STATUS_QUERY_KEY, type StatusData } from '@/lib/status-query'

import { ApiKeysConnectionGuide } from '../api-keys-connection-guide'

let client: QueryClient

beforeEach(() => {
  localStorage.clear()
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
})

afterEach(() => {
  cleanup()
  client.clear()
  localStorage.clear()
})

async function renderGuide(status: StatusData | undefined, desktop = true) {
  const matchMedia = window.matchMedia
  vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
    ...matchMedia(query),
    matches:
      query === '(min-width: 768px)' ? desktop : matchMedia(query).matches,
  }))
  if (status) client.setQueryData(STATUS_QUERY_KEY, status)
  const root = createRootRoute()
  const keys = createRoute({
    getParentRoute: () => root,
    path: '/keys',
    component: ApiKeysConnectionGuide,
  })
  const docs = createRoute({
    getParentRoute: () => root,
    path: '/docs',
    component: () => <h1>API setup documentation</h1>,
  })
  const router = createRouter({
    routeTree: root.addChildren([keys, docs]),
    history: createMemoryHistory({ initialEntries: ['/keys'] }),
  })
  await router.load()
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
  return router
}

it('shows the configured gateway path and copies its public base URL only on request', async () => {
  const user = userEvent.setup()
  const writeText = vi.spyOn(navigator.clipboard, 'writeText')
  await renderGuide({
    server_address:
      'https://api.example.test/team/gateway///?source=settings#guide',
  })
  expect(screen.getByRole('button', { name: 'Quickstart' })).toHaveAttribute(
    'aria-expanded',
    'true'
  )
  const url = 'https://api.example.test/team/gateway/v1'
  expect(screen.getByText(url)).toBeVisible()
  expect(writeText).not.toHaveBeenCalled()
  await user.click(screen.getByRole('button', { name: 'Copy API base URL' }))
  expect(writeText).toHaveBeenCalledExactlyOnceWith(url)
  expect(await screen.findByRole('button', { name: 'Copied' })).toBeVisible()
})

it('does not expose a fallback copy action while the configured address is loading', async () => {
  userEvent.setup()
  const writeText = vi.spyOn(navigator.clipboard, 'writeText')
  const request = vi.spyOn(api, 'get').mockImplementation(async (url) => {
    expect(url).toBe('/api/status')
    return new Promise(() => {})
  })
  await renderGuide(undefined)
  expect(await screen.findByRole('status')).toHaveTextContent('Loading...')
  expect(request).toHaveBeenCalledWith('/api/status')
  expect(
    screen.queryByRole('button', { name: 'Copy API base URL' })
  ).not.toBeInTheDocument()
  expect(
    screen.queryByText(`${window.location.origin}/v1`)
  ).not.toBeInTheDocument()
  expect(writeText).not.toHaveBeenCalled()
})

it('starts collapsed on mobile and opens with the keyboard before navigating to API setup', async () => {
  const user = userEvent.setup()
  const writeText = vi.spyOn(navigator.clipboard, 'writeText')
  const router = await renderGuide(
    { server_address: 'https://gateway.example.test/v1/' },
    false
  )
  const trigger = screen.getByRole('button', { name: 'Quickstart' })
  expect(trigger).toHaveAttribute('aria-expanded', 'false')
  expect(
    screen.queryByRole('button', { name: 'Read the docs' })
  ).not.toBeInTheDocument()
  await user.tab()
  expect(trigger).toHaveFocus()
  await user.keyboard('{Enter}')
  await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'true'))
  expect(screen.getByText('https://gateway.example.test/v1')).toBeVisible()
  expect(writeText).not.toHaveBeenCalled()
  const docs = screen.getByRole('button', { name: 'Read the docs' })
  expect(docs).toHaveAttribute('href', '/docs#api-setup')
  await user.tab()
  expect(
    screen.getByRole('button', { name: 'Copy API base URL' })
  ).toHaveFocus()
  await user.tab()
  expect(docs).toHaveFocus()
  await user.keyboard('{Enter}')
  expect(
    await screen.findByRole('heading', { name: 'API setup documentation' })
  ).toBeVisible()
  expect(router.state.location.pathname).toBe('/docs')
  expect(router.state.location.hash).toBe('api-setup')
  expect(writeText).not.toHaveBeenCalled()
})
