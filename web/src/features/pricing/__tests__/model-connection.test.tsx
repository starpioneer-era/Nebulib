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
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { modelSelectionSchema } from '@/lib/model-selection'

import { ModelConnectionActions } from '../components/model-connection-actions'
import type { PricingModel } from '../types'

async function renderActions(endpointTypes: string[]) {
  const model: PricingModel = {
    id: 1,
    model_name: 'provider/model+preview',
    quota_type: 0,
    model_ratio: 1,
    completion_ratio: 1,
    enable_groups: ['default'],
    supported_endpoint_types: endpointTypes,
  }
  const root = createRootRoute({ component: Outlet })
  const route = createRoute({
    getParentRoute: () => root,
    path: '/pricing',
    component: () => <ModelConnectionActions model={model} />,
  })
  const router = createRouter({
    routeTree: root.addChildren([route]),
    history: createMemoryHistory({ initialEntries: ['/pricing'] }),
  })
  await router.load()
  render(<RouterProvider router={router} />)
  return model
}

describe('Model connection actions', () => {
  it('preserves the exact selected model in both destinations without credentials', async () => {
    const model = await renderActions(['openai'])
    for (const label of ['Try in playground', 'View integration guide']) {
      const link = await screen.findByRole('link', { name: label })
      const url = new URL(
        link.getAttribute('href') ?? '',
        'https://site.example'
      )
      expect(url.searchParams.get('model')).toBe(model.model_name)
      expect([...url.searchParams.keys()]).toEqual(['model'])
    }
    expect(
      screen
        .getByRole('link', { name: 'View integration guide' })
        .getAttribute('href')
    ).toContain('#api-setup')
  })

  it('only offers integration instructions for models without chat support', async () => {
    await renderActions(['embeddings'])
    expect(
      await screen.findByRole('link', { name: 'View integration guide' })
    ).toBeVisible()
    expect(
      screen.queryByRole('link', { name: 'Try in playground' })
    ).not.toBeInTheDocument()
  })
})

describe('Model selection search parameter', () => {
  it('preserves names and safely ignores malformed selections', () => {
    expect(modelSelectionSchema.parse(' provider/model+preview ')).toBe(
      'provider/model+preview'
    )
    for (const value of [
      '',
      '   ',
      ['model'],
      {},
      42,
      'x'.repeat(201),
      'model\ninjection',
      undefined,
    ]) {
      expect(modelSelectionSchema.parse(value)).toBeUndefined()
    }
  })
})
