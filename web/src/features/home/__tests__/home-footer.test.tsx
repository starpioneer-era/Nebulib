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
import {
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { Footer } from '@/components/layout/components/footer'
import { statusQueryOptions, type StatusData } from '@/lib/status-query'
import { useSystemConfigStore } from '@/stores/system-config-store'

import { HomeFooter } from '../components/sections/home-footer'

let queryClient: QueryClient

beforeEach(() => {
  localStorage.clear()
  useSystemConfigStore.setState(
    { ...useSystemConfigStore.getInitialState(), loading: false },
    true
  )
  useSystemConfigStore.getState().setConfig({ demoSiteEnabled: false })
  queryClient = new QueryClient({
    defaultOptions: { queries: { enabled: false, retry: false } },
  })
  queryClient.setQueryData<StatusData>(statusQueryOptions.queryKey, {})
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})

afterEach(() => {
  cleanup()
  queryClient.clear()
  useSystemConfigStore.setState(useSystemConfigStore.getInitialState(), true)
  localStorage.clear()
  vi.restoreAllMocks()
})

async function renderFooter(sharedFooter = false) {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (sharedFooter ? <Footer /> : <HomeFooter />),
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await router.load()
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
  await screen.findByRole('contentinfo')
  return router
}

it('shows grouped local destinations in operating mode and retains the configured brand and project attribution', async () => {
  useSystemConfigStore.getState().setConfig({ systemName: 'Example Gateway' })
  await renderFooter()

  const product = screen.getByRole('navigation', { name: 'Product' })
  expect(
    within(product).getByRole('link', { name: 'Model marketplace' })
  ).toHaveAttribute('href', '/pricing')
  expect(
    within(product).getByRole('link', { name: 'Rankings' })
  ).toHaveAttribute('href', '/rankings')
  expect(
    within(product).getByRole('link', { name: 'Playground' })
  ).toHaveAttribute('href', '/playground')
  const account = screen.getByRole('navigation', { name: 'Account overview' })
  expect(
    within(account).getByRole('link', { name: 'Console' })
  ).toHaveAttribute('href', '/dashboard')
  expect(
    within(account).getByRole('link', { name: 'Recharge' })
  ).toHaveAttribute('href', '/wallet')
  expect(
    within(account).getByRole('link', { name: 'Request logs' })
  ).toHaveAttribute('href', '/usage-logs')
  expect(screen.getByRole('img', { name: 'Example Gateway' })).toBeVisible()
  const attribution = screen.getByRole('link', { name: 'New API' })
  expect(attribution).toHaveAttribute(
    'href',
    'https://github.com/QuantumNous/new-api'
  )
  expect(attribution).toHaveAttribute('target', '_blank')
  expect(attribution).toHaveAttribute('rel', 'noopener noreferrer')
  expect(
    screen.queryByRole('link', { name: 'User Agreement' })
  ).not.toBeInTheDocument()
  expect(
    screen.queryByRole('link', { name: 'Privacy Policy' })
  ).not.toBeInTheDocument()
})

it('keeps Quickstart and client setup hashes when following footer documentation links with the keyboard', async () => {
  const user = userEvent.setup()
  const router = await renderFooter()
  const docs = screen.getByRole('navigation', {
    name: 'footer.columns.docs.title',
  })
  const quickstart = within(docs).getByRole('link', { name: 'Quickstart' })
  expect(quickstart).toHaveAttribute('href', '/#get-connected')
  expect(within(docs).getByRole('link', { name: 'Docs' })).toHaveAttribute(
    'href',
    '/docs'
  )
  quickstart.focus()
  await user.keyboard('{Enter}')
  await waitFor(() => expect(router.state.location.hash).toBe('get-connected'))
  expect(router.state.location.pathname).toBe('/')

  const clientSetup = within(docs).getByRole('link', {
    name: 'Connect an AI client',
  })
  expect(clientSetup).toHaveAttribute('href', '/docs#clients')
  clientSetup.focus()
  await user.keyboard('{Enter}')
  await waitFor(() => expect(router.state.location.pathname).toBe('/docs'))
  expect(router.state.location.hash).toBe('clients')
})

it('keeps custom footer HTML ahead of homepage navigation while retaining attribution and enabled policy links', async () => {
  useSystemConfigStore
    .getState()
    .setConfig({ footerHtml: '<strong>Configured footer</strong>' })
  queryClient.setQueryData<StatusData>(statusQueryOptions.queryKey, {
    user_agreement_enabled: true,
    privacy_policy_enabled: true,
  })
  await renderFooter()

  expect(screen.getByText('Configured footer')).toBeVisible()
  expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
  expect(
    screen.queryByRole('link', { name: 'Model marketplace' })
  ).not.toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'New API' })).toHaveAttribute(
    'href',
    'https://github.com/QuantumNous/new-api'
  )
  expect(screen.getByRole('link', { name: 'User Agreement' })).toHaveAttribute(
    'href',
    '/user-agreement'
  )
  expect(screen.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute(
    'href',
    '/privacy-policy'
  )
})

it('only exposes configured policies in the regular homepage footer', async () => {
  queryClient.setQueryData<StatusData>(statusQueryOptions.queryKey, {
    user_agreement_enabled: true,
    privacy_policy_enabled: false,
  })
  await renderFooter()
  expect(screen.getByRole('link', { name: 'User Agreement' })).toHaveAttribute(
    'href',
    '/user-agreement'
  )
  expect(
    screen.queryByRole('link', { name: 'Privacy Policy' })
  ).not.toBeInTheDocument()
})

it('keeps the shared Footer default unchanged when operating mode callers do not request columns', async () => {
  await renderFooter(true)
  expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'New API' })).toHaveAttribute(
    'href',
    'https://github.com/QuantumNous/new-api'
  )
})
