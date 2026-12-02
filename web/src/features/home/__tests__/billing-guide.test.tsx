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
import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { SystemStatus } from '@/features/auth/types'
import { statusQueryOptions } from '@/lib/status-query'

import { BillingGuide } from '../components/sections/billing-guide'

let queryClient: QueryClient

beforeEach(() => {
  queryClient = new QueryClient({
    defaultOptions: { queries: { enabled: false, retry: false } },
  })
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})

afterEach(() => {
  queryClient.clear()
})

async function renderBillingGuide(status: SystemStatus = {}) {
  queryClient.setQueryData(statusQueryOptions.queryKey, status)
  const router = createRouter({
    routeTree: createRootRoute({ component: BillingGuide }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await router.load()
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
  await screen.findByRole('heading', { name: 'Service policies' })
}

describe('billing guide policies', () => {
  it.each([
    { agreement: false, privacy: false },
    { agreement: true, privacy: false },
    { agreement: false, privacy: true },
    { agreement: true, privacy: true },
  ])(
    'shows only enabled policy routes when agreement=$agreement and privacy=$privacy',
    async ({ agreement, privacy }) => {
      await renderBillingGuide({
        user_agreement_enabled: agreement,
        privacy_policy_enabled: privacy,
      })

      const userAgreement = screen.queryByRole('link', {
        name: 'User Agreement',
      })
      const privacyPolicy = screen.queryByRole('link', {
        name: 'Privacy Policy',
      })
      if (agreement) {
        expect(userAgreement).toBeVisible()
        expect(userAgreement).toHaveAttribute('href', '/user-agreement')
      } else {
        expect(userAgreement).not.toBeInTheDocument()
        expect(
          screen.queryByText('User Agreement', { exact: true })
        ).not.toBeInTheDocument()
      }
      if (privacy) {
        expect(privacyPolicy).toBeVisible()
        expect(privacyPolicy).toHaveAttribute('href', '/privacy-policy')
      } else {
        expect(privacyPolicy).not.toBeInTheDocument()
        expect(
          screen.queryByText('Privacy Policy', { exact: true })
        ).not.toBeInTheDocument()
      }
      const unavailable = screen.queryByText(
        'Service policy details have not been published on this site yet.'
      )
      if (!agreement && !privacy) {
        expect(unavailable).toBeVisible()
      } else {
        expect(unavailable).not.toBeInTheDocument()
      }
    }
  )

  it('keeps billing actions linked to the model catalog, wallet, and usage records', async () => {
    await renderBillingGuide()
    expect(
      screen.getByRole('link', { name: 'Models & pricing' })
    ).toHaveAttribute('href', '/pricing')
    expect(screen.getByRole('link', { name: 'Open wallet' })).toHaveAttribute(
      'href',
      '/wallet'
    )
    expect(
      screen.getByRole('link', { name: 'View usage logs' })
    ).toHaveAttribute('href', '/usage-logs')
  })
})
