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
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { ThemeProvider } from '@/context/theme-provider'
import { statusQueryOptions, type StatusData } from '@/lib/status-query'
import { useAuthStore } from '@/stores/auth-store'
import { useSystemConfigStore } from '@/stores/system-config-store'

import { PublicHeader, type PublicHeaderProps } from '../public-header'

let queryClient: QueryClient

beforeEach(() => {
  localStorage.clear()
  useAuthStore.setState(useAuthStore.getInitialState(), true)
  useSystemConfigStore.setState(
    { ...useSystemConfigStore.getInitialState(), loading: false },
    true
  )
  queryClient = new QueryClient({
    defaultOptions: { queries: { enabled: false, retry: false } },
  })
  queryClient.setQueryData<StatusData>(statusQueryOptions.queryKey, {})
  queryClient.setQueryData(['notice'], { success: true, data: '' })
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})

afterEach(() => {
  cleanup()
  queryClient.clear()
  useAuthStore.setState(useAuthStore.getInitialState(), true)
  useSystemConfigStore.setState(useSystemConfigStore.getInitialState(), true)
  localStorage.clear()
  vi.restoreAllMocks()
})

async function renderHeader(props: PublicHeaderProps = {}, initialEntry = '/') {
  const rootRoute = createRootRoute({
    component: () => (
      <PublicHeader
        siteName='New API'
        showThemeSwitch={false}
        showNotifications={false}
        {...props}
      />
    ),
  })
  const router = createRouter({
    routeTree: rootRoute.addChildren([
      createRoute({ getParentRoute: () => rootRoute, path: '/' }),
      createRoute({ getParentRoute: () => rootRoute, path: '/$' }),
    ]),
    history: createMemoryHistory({ initialEntries: [initialEntry] }),
  })
  await router.load()
  render(
    <ThemeProvider defaultTheme='light'>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </ThemeProvider>
  )
  await screen.findByRole('link', { name: /New API$/ })
  return router
}

it('keeps primary destinations visible and puts secondary destinations in an accessible More menu', async () => {
  const user = userEvent.setup()
  await renderHeader()

  expect(
    screen.getByRole('link', { name: 'Model marketplace' })
  ).toHaveAttribute('href', '/pricing')
  expect(screen.getByRole('link', { name: 'Docs' })).toHaveAttribute(
    'href',
    '/docs'
  )
  expect(screen.getByRole('link', { name: 'Console' })).toHaveAttribute(
    'href',
    '/dashboard'
  )
  expect(
    screen.getByRole('link', { name: 'Home', current: 'page' })
  ).toHaveAttribute('href', '/')
  expect(
    screen.queryByRole('menuitem', { name: 'Rankings' })
  ).not.toBeInTheDocument()
  const more = screen.getByRole('button', { name: 'More' })
  more.focus()
  await user.keyboard('{Enter}')
  const menu = await screen.findByRole('menu', { name: 'More' })
  expect(
    within(menu).getByRole('menuitem', { name: 'Rankings' })
  ).toHaveAttribute('href', '/rankings')
  expect(within(menu).getByRole('menuitem', { name: 'About' })).toHaveAttribute(
    'href',
    '/about'
  )
  await user.keyboard('{Escape}')
  expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  expect(more).toHaveFocus()
})

it('returns from an inner page to the homepage using the labeled header shortcut', async () => {
  const user = userEvent.setup()
  const router = await renderHeader({}, '/examples')
  const shortcut = screen.getByRole('link', { name: 'Back to Home' })
  expect(shortcut).toHaveAttribute('href', '/')
  expect(screen.queryByRole('link', { name: 'Home' })).not.toBeInTheDocument()
  shortcut.focus()
  await user.keyboard('{Enter}')
  expect(
    await screen.findByRole('link', { name: 'Home', current: 'page' })
  ).toBeVisible()
  expect(router.state.location.pathname).toBe('/')
  expect(
    screen.queryByRole('link', { name: 'Back to Home' })
  ).not.toBeInTheDocument()
})

it('keeps configured hidden destinations absent in both desktop and mobile navigation', async () => {
  queryClient.setQueryData<StatusData>(statusQueryOptions.queryKey, {
    HeaderNavModules: JSON.stringify({
      home: false,
      docs: false,
      rankings: false,
      pricing: false,
    }),
  })
  const user = userEvent.setup()
  await renderHeader()
  expect(screen.queryByRole('link', { name: 'Home' })).not.toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Docs' })).not.toBeInTheDocument()
  expect(
    screen.queryByRole('link', { name: 'Model marketplace' })
  ).not.toBeInTheDocument()
  await user.click(
    screen.getByRole('button', { name: 'Toggle navigation menu' })
  )
  const menu = await screen.findByRole('menu', {
    name: 'Toggle navigation menu',
  })
  expect(
    within(menu).queryByRole('menuitem', { name: 'Home' })
  ).not.toBeInTheDocument()
  expect(
    within(menu).queryByRole('menuitem', { name: 'Docs' })
  ).not.toBeInTheDocument()
  expect(
    within(menu).queryByRole('menuitem', { name: 'Rankings' })
  ).not.toBeInTheDocument()
  expect(
    within(menu).getByRole('menuitem', { name: 'Console' })
  ).toHaveAttribute('href', '/dashboard')
})

it('unmounts mobile links after closing, returns focus, and keeps mobile language access available', async () => {
  const user = userEvent.setup()
  await renderHeader()
  expect(
    screen.getAllByRole('button', { name: 'Change language' })
  ).toHaveLength(2)
  const trigger = screen.getByRole('button', { name: 'Toggle navigation menu' })
  expect(trigger).toHaveAttribute('aria-expanded', 'false')
  await user.click(trigger)
  const menu = await screen.findByRole('menu', {
    name: 'Toggle navigation menu',
  })
  expect(
    within(menu).getByRole('menuitem', { name: 'Model marketplace' })
  ).toHaveAttribute('href', '/pricing')
  expect(within(menu).getByRole('menuitem', { name: 'Home' })).toHaveAttribute(
    'href',
    '/'
  )
  expect(within(menu).getByRole('menuitem', { name: 'About' })).toBeVisible()
  expect(
    within(menu).getByRole('menuitem', { name: 'Sign in' })
  ).toHaveAttribute('href', '/sign-in')
  await user.keyboard('{Escape}')
  expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  expect(trigger).toHaveAttribute('aria-expanded', 'false')
  expect(trigger).toHaveFocus()
  await user.tab()
  expect(screen.queryByRole('menuitem')).not.toBeInTheDocument()
})

it('keeps custom external and disabled links in More without losing their navigation semantics', async () => {
  queryClient.setQueryData<StatusData>(statusQueryOptions.queryKey, {
    HeaderNavModules: JSON.stringify({
      home: false,
      console: false,
      pricing: false,
      rankings: false,
      docs: false,
      about: false,
    }),
  })
  const user = userEvent.setup()
  await renderHeader({
    navLinks: [
      {
        title: 'Service status',
        href: 'https://status.example.com',
        external: true,
      },
      { title: 'Coming soon', href: '/soon', disabled: true },
    ],
  })
  await user.click(screen.getByRole('button', { name: 'More' }))
  const menu = await screen.findByRole('menu', { name: 'More' })
  const external = within(menu).getByRole('menuitem', {
    name: 'Service status',
  })
  expect(external).toHaveAttribute('href', 'https://status.example.com')
  expect(external).toHaveAttribute('target', '_blank')
  expect(external).toHaveAttribute('rel', 'noopener noreferrer')
  expect(
    within(menu).getByRole('menuitem', { name: 'Coming soon' })
  ).toHaveAttribute('aria-disabled', 'true')
})

it('keeps the existing sign-in-required prompt when a protected destination is selected from More', async () => {
  queryClient.setQueryData<StatusData>(statusQueryOptions.queryKey, {
    HeaderNavModules: JSON.stringify({
      rankings: { enabled: true, requireAuth: true },
    }),
  })
  const user = userEvent.setup()
  const router = await renderHeader()
  await user.click(screen.getByRole('button', { name: 'More' }))
  await user.click(await screen.findByRole('menuitem', { name: 'Rankings' }))
  expect(
    await screen.findByRole('dialog', { name: 'Sign in required' })
  ).toBeVisible()
  expect(router.state.location.pathname).toBe('/')
  await user.click(screen.getByRole('button', { name: 'Cancel' }))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

it.each([
  ['/pricing/example-model', 'Model marketplace'],
  ['/docs/', 'Docs'],
  ['/dashboard/', 'Console'],
])(
  'marks the parent navigation entry for %s on desktop and mobile',
  async (pathname, title) => {
    const user = userEvent.setup()
    await renderHeader({}, pathname)
    expect(
      screen.getByRole('link', { name: title, current: 'page' })
    ).toBeVisible()
    expect(
      screen.getByRole('link', { name: 'Back to Home' })
    ).not.toHaveAttribute('aria-current')
    await user.click(
      screen.getByRole('button', { name: 'Toggle navigation menu' })
    )
    const menu = await screen.findByRole('menu', {
      name: 'Toggle navigation menu',
    })
    expect(within(menu).getByRole('menuitem', { name: title })).toHaveAttribute(
      'aria-current',
      'page'
    )
    expect(
      within(menu).getByRole('menuitem', { name: 'Home' })
    ).not.toHaveAttribute('aria-current')
  }
)

it('does not mark a different route sharing the same prefix as current', async () => {
  await renderHeader({}, '/pricing-preview')
  expect(
    screen.getByRole('link', { name: 'Model marketplace' })
  ).not.toHaveAttribute('aria-current')
  expect(
    screen.queryByRole('link', { current: 'page' })
  ).not.toBeInTheDocument()
})

it('keeps language and theme controls in both header layouts without exposing experimental styles', async () => {
  await renderHeader({ showThemeSwitch: true, showLanguageSwitcher: true })
  expect(
    screen.queryAllByRole('button', { name: 'Visual style' })
  ).toHaveLength(0)
  expect(screen.getAllByRole('button', { name: 'Toggle theme' })).toHaveLength(
    2
  )
  expect(
    screen.getAllByRole('button', { name: 'Change language' })
  ).toHaveLength(2)
})
