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
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { SiteSectionNav } from '../index'

async function renderNavigation(initialEntry = '/') {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  const rootRoute = createRootRoute({ component: Outlet })
  const destinations = [
    { path: '/', active: 'home' },
    { path: '/pricing', active: 'models' },
    { path: '/wallet', active: 'wallet' },
    { path: '/docs', active: 'docs' },
    { path: '/rankings', active: 'rankings' },
  ] as const
  const routeTree = rootRoute.addChildren(
    destinations.map((destination) =>
      createRoute({
        getParentRoute: () => rootRoute,
        path: destination.path,
        component: () => <SiteSectionNav active={destination.active} />,
      })
    )
  )
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [initialEntry] }),
  })
  await router.load()
  render(<RouterProvider router={router} />)
  return screen.findByRole('navigation', { name: 'Platform navigation' })
}

describe('Site section navigation', () => {
  it('marks rankings as the current destination when its page is open', async () => {
    const nav = await renderNavigation('/rankings')
    expect(
      within(nav).getByRole('link', { name: 'Rankings', current: 'page' })
    ).toHaveAttribute('href', '/rankings')
    expect(within(nav).getAllByRole('link', { current: 'page' })).toHaveLength(
      1
    )
    expect(within(nav).getAllByRole('link')).toHaveLength(5)
  })

  it('shows the four destinations and identifies only the current page', async () => {
    const nav = await renderNavigation()
    const links = within(nav).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/',
      '/pricing',
      '/wallet',
      '/docs',
    ])
    expect(within(nav).getByRole('link', { name: 'Home' })).toHaveAttribute(
      'aria-current',
      'page'
    )
    expect(
      within(nav).getByRole('link', { name: 'Model marketplace' })
    ).not.toHaveAttribute('aria-current')
    expect(
      within(nav).getByRole('link', { name: 'Recharge' })
    ).not.toHaveAttribute('aria-current')
  })

  it('opens pricing, wallet, and docs with keyboard navigation and updates the current page', async () => {
    const user = userEvent.setup()
    const nav = await renderNavigation()
    within(nav).getByRole('link', { name: 'Home' }).focus()
    await user.tab()
    expect(
      screen.getByRole('link', { name: 'Model marketplace' })
    ).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(
      await screen.findByRole('link', {
        name: 'Model marketplace',
        current: 'page',
      })
    ).toBeVisible()
    expect(screen.getAllByRole('link', { current: 'page' })).toHaveLength(1)
    const pricingLink = screen.getByRole('link', { name: 'Model marketplace' })
    pricingLink.focus()
    await user.tab()
    expect(screen.getByRole('link', { name: 'Recharge' })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(
      await screen.findByRole('link', { name: 'Recharge', current: 'page' })
    ).toBeVisible()
    screen.getByRole('link', { name: 'Recharge' }).focus()
    await user.tab()
    expect(screen.getByRole('link', { name: 'Docs' })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(
      await screen.findByRole('link', { name: 'Docs', current: 'page' })
    ).toBeVisible()
    expect(screen.getAllByRole('link', { current: 'page' })).toHaveLength(1)
  })
})
