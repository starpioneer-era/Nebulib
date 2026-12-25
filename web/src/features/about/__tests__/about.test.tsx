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
  createRouter,
  createRootRoute,
  RouterProvider,
} from '@tanstack/react-router'
import { render, screen, cleanup } from '@testing-library/react'
import { afterEach, it, expect, vi } from 'vitest'

import { About } from '../index'

vi.mock('@/components/layout', () => ({
  PublicLayout: ({ children }: { children: React.ReactNode }) => (
    <main>{children}</main>
  ),
}))
vi.mock('@/stores/system-config-store', () => ({
  useSystemConfigStore: () => ({
    systemName: 'Demo Gateway',
    logo: '/logo.png',
  }),
}))
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}))
afterEach(cleanup)
function openPage(content: string) {
  const client = new QueryClient({
    defaultOptions: { queries: { enabled: false } },
  })
  client.setQueryData(['about-content'], { success: true, data: content })
  const router = createRouter({
    routeTree: createRootRoute({ component: About }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}
it('shows the configured brand with links and upstream attribution when no content is set', async () => {
  openPage('  ')
  expect(
    await screen.findByRole('heading', { name: 'Demo Gateway' })
  ).toBeVisible()
  expect(
    screen.getByRole('link', { name: /Model marketplace/ })
  ).toHaveAttribute('href', '/pricing')
  expect(screen.getByRole('link', { name: /Quickstart/ })).toHaveAttribute(
    'href',
    '/docs#api-setup'
  )
  expect(
    screen.getByRole('link', { name: 'AGPL v3.0 License' })
  ).toHaveAttribute(
    'href',
    'https://github.com/QuantumNous/new-api/blob/main/LICENSE'
  )
})
it('uses configured content in place of the default page', async () => {
  openPage('https://example.org/about')
  expect(await screen.findByTitle('About')).toHaveAttribute(
    'src',
    'https://example.org/about'
  )
  expect(screen.queryByRole('heading', { name: 'Demo Gateway' })).toBeNull()
})
