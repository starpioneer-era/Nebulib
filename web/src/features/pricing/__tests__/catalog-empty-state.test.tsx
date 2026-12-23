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
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { EmptyState } from '../components/empty-state'

describe('model catalog empty states', () => {
  it('explains an empty catalog and provides setup links without suggesting a filter problem', async () => {
    const user = userEvent.setup()
    const router = createRouter({
      routeTree: createRootRoute({
        component: () => (
          <EmptyState
            catalogEmpty
            hasActiveFilters={false}
            onClearFilters={vi.fn()}
          />
        ),
      }),
      history: createMemoryHistory({ initialEntries: ['/'] }),
    })
    await router.load()
    render(<RouterProvider router={router} />)
    expect(await screen.findByText('No models are listed yet.')).toBeVisible()
    await user.tab()
    expect(screen.getByRole('link', { name: 'API setup' })).toHaveFocus()
    expect(
      screen.getByText(
        'Check the model catalog later for available models and pricing.'
      )
    ).toBeVisible()
    expect(
      screen.queryByText('No models match your current filters.')
    ).not.toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('keeps keyboard reset available when a search returns no matches', async () => {
    const user = userEvent.setup()
    const reset = vi.fn()
    render(
      <EmptyState
        searchQuery='example-model'
        hasActiveFilters={false}
        onClearFilters={reset}
      />
    )
    expect(
      screen.getByText(
        'No results for "example-model". Try adjusting your search or filters.'
      )
    ).toBeVisible()
    await user.tab()
    expect(
      screen.getByRole('button', { name: 'Clear all filters' })
    ).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(reset).toHaveBeenCalledOnce()
    expect(
      screen.queryByRole('navigation', { name: 'Quickstart' })
    ).not.toBeInTheDocument()
  })

  it('retains filter guidance and reset when an existing catalog is filtered out', async () => {
    const user = userEvent.setup()
    const reset = vi.fn()
    render(<EmptyState hasActiveFilters onClearFilters={reset} />)
    expect(
      screen.getByText('No models match your current filters.')
    ).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Clear all filters' }))
    expect(reset).toHaveBeenCalledOnce()
  })
})
