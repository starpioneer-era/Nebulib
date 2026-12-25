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
import { act, cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { DirectionProvider } from '@/context/direction-provider'
import { SiteStyleProvider } from '@/context/site-style-provider'
import { ThemeCustomizationProvider } from '@/context/theme-customization-provider'
import { ThemeProvider, useTheme } from '@/context/theme-provider'
import { statusQueryOptions, type StatusData } from '@/lib/status-query'
import { useAuthStore } from '@/stores/auth-store'
import { useSystemConfigStore } from '@/stores/system-config-store'

import { AuthenticatedLayout } from '../authenticated-layout'
import { SectionPageLayout } from '../section-page-layout'

let queryClient: QueryClient

beforeEach(() => {
  localStorage.clear()
  for (const name of [
    'sidebar_state',
    'layout_collapsible',
    'layout_variant',
    'dir',
  ]) {
    document.cookie = `${name}=; path=/; max-age=0`
  }
  useAuthStore.setState(useAuthStore.getInitialState(), true)
  useAuthStore
    .getState()
    .auth.setUser({ id: 1, username: 'layout-test', role: 1 })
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
  vi.stubGlobal('innerWidth', 1280)
})

afterEach(() => {
  cleanup()
  queryClient.clear()
  useAuthStore.setState(useAuthStore.getInitialState(), true)
  useSystemConfigStore.setState(useSystemConfigStore.getInitialState(), true)
  localStorage.clear()
  for (const name of [
    'sidebar_state',
    'layout_collapsible',
    'layout_variant',
    'dir',
  ]) {
    document.cookie = `${name}=; path=/; max-age=0`
  }
  document.documentElement.classList.remove('light', 'dark')
  document.documentElement.removeAttribute('dir')
  for (const name of document.body.getAttributeNames()) {
    if (name.startsWith('data-theme-')) document.body.removeAttribute(name)
  }
  vi.unstubAllGlobals()
})

function ConsoleThemeReadout() {
  const theme = useTheme()
  return (
    <output aria-label='Console resolved theme'>{theme.resolvedTheme}</output>
  )
}

function ConsoleTestPage() {
  return (
    <AuthenticatedLayout>
      <SectionPageLayout>
        <SectionPageLayout.Title>Console test page</SectionPageLayout.Title>
        <SectionPageLayout.Content>
          <p>Console child content</p>
          <ConsoleThemeReadout />
        </SectionPageLayout.Content>
      </SectionPageLayout>
    </AuthenticatedLayout>
  )
}

async function renderConsole() {
  const rootRoute = createRootRoute({ component: Outlet })
  const consoleRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/keys',
    component: ConsoleTestPage,
  })
  const homeRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/',
    component: () => <h1>Public landing page</h1>,
  })
  const router = createRouter({
    routeTree: rootRoute.addChildren([homeRoute, consoleRoute]),
    history: createMemoryHistory({ initialEntries: ['/keys'] }),
  })
  await router.load()
  const view = render(
    <ThemeProvider defaultTheme='light'>
      <SiteStyleProvider defaultStyle='console'>
        <ThemeCustomizationProvider>
          <DirectionProvider>
            <QueryClientProvider client={queryClient}>
              <RouterProvider router={router} />
            </QueryClientProvider>
          </DirectionProvider>
        </ThemeCustomizationProvider>
      </SiteStyleProvider>
    </ThemeProvider>
  )
  await screen.findByRole('heading', { name: 'Console test page' })
  return view
}

describe('Console layout', () => {
  it('opens the prompt library directly from the main sidebar', async () => {
    await renderConsole()
    expect(
      screen.getByRole('link', { name: 'Prompt library' })
    ).toHaveAttribute('href', '/examples?tab=prompts')
  })

  it.each([320, 1280])(
    'returns directly to the public homepage from the console header at %ipx',
    async (width) => {
      vi.stubGlobal('innerWidth', width)
      const user = userEvent.setup()
      await renderConsole()
      const home = within(screen.getByRole('banner')).getByRole('link', {
        name: 'Back to Home',
      })
      expect(home).toHaveAttribute('href', '/')
      expect(home).toHaveTextContent('Back to Home')
      home.focus()
      await user.keyboard('{Enter}')
      expect(
        await screen.findByRole('heading', { name: 'Public landing page' })
      ).toBeVisible()
    }
  )

  it('collapses and expands the desktop sidebar without removing the child page', async () => {
    const user = userEvent.setup()
    const view = await renderConsole()
    const sidebar = view.container.querySelector('[data-slot="sidebar"]')
    const toggle = within(screen.getByRole('banner')).getByRole('button', {
      name: 'Toggle Sidebar',
    })
    expect(sidebar).toHaveAttribute('data-state', 'expanded')

    await user.click(toggle)
    expect(sidebar).toHaveAttribute('data-state', 'collapsed')
    expect(screen.getByText('Console child content')).toBeVisible()
    await user.click(toggle)
    expect(sidebar).toHaveAttribute('data-state', 'expanded')
  })

  it('keeps the themed child page bounded below the header with its own scroll container', async () => {
    const view = await renderConsole()
    const shell = view.container.querySelector('[data-slot="sidebar-wrapper"]')
    expect(shell).toHaveClass('site-design-surface', 'console-ui-trial')
    expect(screen.getByLabelText('Console resolved theme')).toHaveTextContent(
      'dark'
    )
    const inset = view.container.querySelector('[data-slot="sidebar-inset"]')
    expect(inset).toHaveClass(
      'h-[calc(100svh-var(--app-header-height,0px))]',
      'min-h-0',
      'overflow-hidden'
    )
    const content = screen.getByText('Console child content')
    expect(content.closest('main')).toHaveClass(
      'min-h-0',
      'flex-1',
      'overflow-hidden'
    )
    expect(content.parentElement).toHaveClass(
      'min-h-0',
      'flex-1',
      'overflow-auto'
    )
  })

  it('unmounts the child page as soon as the signed-in user is cleared', async () => {
    await renderConsole()
    expect(screen.getByText('Console child content')).toBeVisible()

    act(() => {
      useAuthStore.getState().auth.reset()
    })

    expect(screen.queryByText('Console child content')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'Console test page' })
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Toggle Sidebar' })
    ).not.toBeInTheDocument()
  })
})
