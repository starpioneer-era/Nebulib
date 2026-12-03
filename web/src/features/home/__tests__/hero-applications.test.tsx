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
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { SiteStyleProvider } from '@/context/site-style-provider'
import { statusQueryOptions } from '@/lib/status-query'

import { Hero } from '../components/sections/hero'

let queryClient: QueryClient

beforeEach(() => {
  localStorage.clear()
  queryClient = new QueryClient({
    defaultOptions: { queries: { enabled: false, retry: false } },
  })
  queryClient.setQueryData(statusQueryOptions.queryKey, {})
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})

afterEach(() => {
  cleanup()
  queryClient.clear()
  vi.restoreAllMocks()
  localStorage.clear()
})

async function renderHero(
  style: 'professional' | 'cartoon' | 'console',
  isAuthenticated = false
) {
  const rootRoute = createRootRoute()
  const homeRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/',
    component: () => <Hero isAuthenticated={isAuthenticated} />,
  })
  const destinations = [
    { path: '/sign-up', heading: 'Create account' },
    { path: '/dashboard', heading: 'Dashboard' },
    { path: '/pricing', heading: 'Model pricing' },
    { path: '/docs', heading: 'Documentation' },
    { path: '/examples', heading: 'Creative examples' },
    { path: '/playground', heading: 'Model playground' },
  ] as const
  const destinationRoutes = destinations.map((destination) =>
    createRoute({
      getParentRoute: () => rootRoute,
      path: destination.path,
      component: () => <h1>{destination.heading}</h1>,
    })
  )
  const router = createRouter({
    routeTree: rootRoute.addChildren([homeRoute, ...destinationRoutes]),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await router.load()
  render(
    <QueryClientProvider client={queryClient}>
      <SiteStyleProvider defaultStyle={style}>
        <RouterProvider router={router} />
      </SiteStyleProvider>
    </QueryClientProvider>
  )
  await screen.findByRole('heading', { level: 1 })
}

describe('Hero primary navigation', () => {
  it.each(['professional', 'cartoon', 'console'] as const)(
    'hides supported applications in the %s hero while keeping its primary destinations accessible',
    async (style) => {
      const user = userEvent.setup()
      await renderHero(style)

      expect(
        screen.queryByRole('region', { name: 'Supported Applications' })
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole('link', { name: 'Cherry Studio' })
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole('link', { name: 'CC Switch' })
      ).not.toBeInTheDocument()

      const gallery = screen.getByRole('link', {
        name: 'Explore creative examples',
      })
      expect(gallery).toHaveAccessibleDescription(
        'Posters, music and short fiction'
      )
      expect(within(gallery).queryByRole('img')).not.toBeInTheDocument()

      const actionRole = style === 'professional' ? 'link' : 'button'
      const start = screen.getByRole(actionRole, { name: 'Create account' })
      const models = screen.getByRole(actionRole, {
        name: 'Models & pricing',
      })
      const docs = screen.getByRole(actionRole, { name: 'Read the docs' })
      expect(start).toHaveAttribute('href', '/sign-up')
      expect(models).toHaveAttribute('href', '/pricing')
      expect(docs).toHaveAttribute('href', '/docs')
      for (const destination of [start, models, docs]) {
        expect(destination).toBeVisible()
        expect(destination).not.toHaveAttribute('target')
      }

      start.focus()
      expect(start).toHaveFocus()
      await user.tab()
      expect(models).toHaveFocus()
      await user.tab()
      expect(docs).toHaveFocus()
    }
  )
})

describe('Professional hero scene navigation', () => {
  it.each([
    { name: 'Explore creative examples', destination: 'Creative examples' },
    { name: 'Chat with AI', destination: 'Model playground' },
    { name: 'See how to use the API', destination: 'Documentation' },
    { name: 'Create account', destination: 'Create account' },
    { name: 'Models & pricing', destination: 'Model pricing' },
    { name: 'Read the docs', destination: 'Documentation' },
    { name: 'Playground', destination: 'Model playground' },
  ])(
    'reaches $destination by tabbing to $name and pressing Enter',
    async ({ name, destination }) => {
      const user = userEvent.setup()
      await renderHero('professional')
      for (const action of [
        'Explore creative examples',
        'Chat with AI',
        'See how to use the API',
        'Create account',
        'Models & pricing',
        'Read the docs',
        'Playground',
      ]) {
        await user.tab()
        expect(screen.getByRole('link', { name: action })).toHaveFocus()
        if (action === name) break
      }
      await user.keyboard('{Enter}')

      expect(
        await screen.findByRole('heading', { name: destination })
      ).toBeVisible()
    }
  )

  it('keeps keyboard navigation to the playground available while scene animation is paused', async () => {
    const matchMedia = window.matchMedia.bind(window)
    vi.spyOn(window, 'matchMedia').mockImplementation((query) => {
      const media = matchMedia(query)
      return query === '(prefers-reduced-motion: reduce)'
        ? { ...media, matches: false }
        : media
    })
    const user = userEvent.setup()
    await renderHero('professional')
    const figure = screen.getByRole('figure', {
      name: 'Routing illustration',
    })

    within(figure).getByRole('button', { name: 'Pause animation' }).focus()
    await user.keyboard('{Enter}')
    expect(
      within(figure).getByRole('button', { name: 'Resume animation' })
    ).toHaveFocus()
    await user.tab({ shift: true })
    expect(
      within(figure).getByRole('link', { name: 'Playground' })
    ).toHaveFocus()
    await user.keyboard('{Enter}')

    expect(
      await screen.findByRole('heading', { name: 'Model playground' })
    ).toBeVisible()
  })

  it('opens the console instead of registration for an authenticated visitor', async () => {
    const user = userEvent.setup()
    await renderHero('professional', true)
    const figure = screen.getByRole('figure', {
      name: 'Routing illustration',
    })
    const consoleAction = within(figure).getByRole('link', {
      name: 'Open console',
    })

    expect(consoleAction).toHaveAttribute('href', '/dashboard')
    expect(
      within(figure).queryByRole('link', { name: 'Create account' })
    ).not.toBeInTheDocument()
    for (const [name, href] of [
      ['Models & pricing', '/pricing'],
      ['Read the docs', '/docs'],
      ['Playground', '/playground'],
    ]) {
      expect(within(figure).getByRole('link', { name })).toHaveAttribute(
        'href',
        href
      )
    }

    for (const name of [
      'Explore creative examples',
      'Chat with AI',
      'See how to use the API',
    ]) {
      await user.tab()
      expect(screen.getByRole('link', { name })).toHaveFocus()
    }
    await user.tab()
    expect(consoleAction).toHaveFocus()
    await user.keyboard('{Enter}')

    expect(
      await screen.findByRole('heading', { name: 'Dashboard' })
    ).toBeVisible()
  })
})
