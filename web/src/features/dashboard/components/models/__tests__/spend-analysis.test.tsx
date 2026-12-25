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

import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'

import { formatLogQuota } from '@/lib/format'

import { SpendAnalysis } from '../spend-analysis'

vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@tanstack/react-router')>()),
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => (
    <a href={to}>{children}</a>
  ),
}))

it('groups time buckets, divides by all requests and uses all models for shares', async () => {
  const user = userEvent.setup()
  const data = [
    { model_name: 'small', quota: 10, count: 2 },
    { model_name: 'main', quota: 50, count: 1 },
    { model_name: 'main', quota: 20, count: 6 },
    { model_name: 'other', quota: 20, count: 0 },
    { model_name: 'free', quota: 0, count: 15 },
  ].map((item, index) => ({ ...item, created_at: index }))
  render(<SpendAnalysis data={data} loading={false} scope='All users' />)
  const rows = screen.getAllByRole('listitem')
  expect(rows).toHaveLength(3)
  expect(within(rows[0]).getByText('main')).toBeVisible()
  expect(within(rows[0]).getByText('70%')).toBeVisible()
  expect(within(rows[0]).getByText('7')).toBeVisible()
  expect(within(rows[0]).getByText(formatLogQuota(10))).toBeVisible()
  expect(within(rows[1]).getByText('—')).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Show All' }))
  expect(screen.getByText('free')).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Collapse' }))
  expect(screen.queryByText('free')).toBeNull()
})

it('does not show stale costs while loading or a fictitious total for an empty result', () => {
  const { rerender } = render(
    <SpendAnalysis
      data={[{ model_name: 'old', created_at: 1, quota: 50 }]}
      loading
    />
  )
  expect(screen.queryByText('old')).toBeNull()
  rerender(<SpendAnalysis data={[]} loading={false} />)
  expect(screen.getByText('No data available')).toBeVisible()
  expect(screen.queryByText('Total cost')).toBeNull()
})

it('summarizes the last day by model, combining the long tail without making up empty shares', () => {
  const data = [35, 26, 19, 13, 7].map((quota, i) => ({
    created_at: i,
    model_name: String(i),
    quota,
  }))
  const { rerender } = render(
    <SpendAnalysis compact data={data} loading={false} />
  )
  expect(screen.getAllByRole('listitem')).toHaveLength(4)
  expect(screen.getByText('Other models')).toBeVisible()
  expect(screen.getByText('20%')).toBeVisible()
  rerender(<SpendAnalysis compact data={data} loading />)
  expect(screen.queryByRole('list')).toBeNull()
  rerender(
    <SpendAnalysis
      compact
      data={[{ created_at: 1, quota: 0 }]}
      loading={false}
    />
  )
  expect(screen.queryByRole('list')).toBeNull()
})
