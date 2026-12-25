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
import { render, screen, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import { ModelDirectory } from '../components/sections/platform-sections'

afterEach(() => {
  vi.restoreAllMocks()
})

it('keeps each illustration decorative and routes the whole card to its model category', async () => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => <ModelDirectory models={[]} />,
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await router.load()
  render(<RouterProvider router={router} />)
  const directory = await screen.findByRole('region', {
    name: 'Find a model for your task',
  })
  expect(directory.querySelector('.directory-mark')).toHaveAttribute(
    'aria-hidden',
    'true'
  )
  const actions = [
    '.model-cursor',
    '.model-sun',
    '.model-vinyl',
    '.model-playhead',
  ]
  for (const selector of actions) {
    expect(directory.querySelectorAll(selector)).toHaveLength(1)
  }
  for (const [label, category] of [
    ['Text & code', 'text'],
    ['Images', 'images'],
    ['Audio', 'audio'],
    ['Video', 'video'],
  ]) {
    const card = within(directory).getByRole('link', {
      name: new RegExp(`^${label}`),
    })
    expect(card).toHaveAttribute('href', `/pricing?category=${category}`)
    expect(card.querySelector('svg.model-illustration')).toHaveAttribute(
      'aria-hidden',
      'true'
    )
    expect(card.querySelector('[tabindex="0"]')).toBeNull()
  }
})
