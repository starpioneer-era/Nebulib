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
import userEvent from '@testing-library/user-event'
import { useState, type ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'

import type { ModelRanking, RankingPeriod } from '../../types'
import { ModelLeaderboard } from '../model-leaderboard'
import { PulseSection } from '../pulse-section'
import { RankingsHero } from '../rankings-hero'

const longModelName =
  'lab/large-reasoning-model-2026-11-30-preview:extended-context'
const rankings: ModelRanking[] = [
  {
    rank: 1,
    model_name: longModelName,
    vendor: 'Example Labs',
    category: 'all',
    total_tokens: 2500000,
    share: 0.5,
    growth_pct: 12.4,
  },
  {
    rank: 3,
    model_name: 'reasoning-small',
    vendor: 'Example Labs',
    category: 'all',
    total_tokens: 1300000,
    share: 0.26,
    growth_pct: -3.2,
  },
  {
    rank: 7,
    model_name: 'multimodal-standard',
    vendor: 'Example Labs',
    category: 'all',
    total_tokens: 800000,
    share: 0.16,
    growth_pct: 0,
  },
  {
    rank: 12,
    model_name: 'text-compact',
    vendor: 'Example Labs',
    category: 'all',
    total_tokens: 400000,
    share: 0.08,
    growth_pct: 2.1,
  },
]

function PeriodFilter(props: {
  onPeriodChange: (period: RankingPeriod) => void
}) {
  const [period, setPeriod] = useState<RankingPeriod>('today')
  return (
    <RankingsHero
      period={period}
      onPeriodChange={(nextPeriod) => {
        props.onPeriodChange(nextPeriod)
        setPeriod(nextPeriod)
      }}
    />
  )
}

async function renderRankings(content: ReactNode) {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  const router = createRouter({
    routeTree: createRootRoute({ component: () => content }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await router.load()
  render(<RouterProvider router={router} />)
}

describe('Rankings design', () => {
  it('selects the clicked time period and reports its existing API value', async () => {
    const user = userEvent.setup()
    const onPeriodChange = vi.fn()
    render(<PeriodFilter onPeriodChange={onPeriodChange} />)
    const periods = screen.getByRole('tablist', { name: 'Period' })
    expect(within(periods).getAllByRole('tab')).toHaveLength(4)
    expect(within(periods).getByRole('tab', { name: 'Today' })).toHaveAttribute(
      'aria-selected',
      'true'
    )

    await user.click(within(periods).getByRole('tab', { name: 'Month' }))

    expect(onPeriodChange).toHaveBeenCalledWith('month')
    expect(within(periods).getByRole('tab', { name: 'Month' })).toHaveAttribute(
      'aria-selected',
      'true'
    )
    expect(within(periods).getByRole('tab', { name: 'Today' })).toHaveAttribute(
      'aria-selected',
      'false'
    )
  })

  it('moves period focus with the keyboard and only applies it with Enter or Space', async () => {
    const user = userEvent.setup()
    const onPeriodChange = vi.fn()
    render(<PeriodFilter onPeriodChange={onPeriodChange} />)
    const today = screen.getByRole('tab', { name: 'Today' })
    const week = screen.getByRole('tab', { name: 'Week' })
    const year = screen.getByRole('tab', { name: 'Year' })
    await user.tab()
    expect(today).toHaveFocus()

    await user.keyboard('{ArrowRight}')
    expect(week).toHaveFocus()
    expect(today).toHaveAttribute('aria-selected', 'true')
    expect(onPeriodChange).not.toHaveBeenCalled()
    await user.keyboard('{Enter}')
    expect(week).toHaveAttribute('aria-selected', 'true')
    expect(onPeriodChange).toHaveBeenLastCalledWith('week')

    await user.keyboard('{End}')
    expect(year).toHaveFocus()
    expect(week).toHaveAttribute('aria-selected', 'true')
    expect(onPeriodChange).toHaveBeenCalledTimes(1)
    await user.keyboard(' ')
    expect(year).toHaveAttribute('aria-selected', 'true')
    expect(onPeriodChange).toHaveBeenLastCalledWith('year')
  })

  it('preserves the full long model name and model and vendor destinations', async () => {
    await renderRankings(<ModelLeaderboard rows={[rankings[0]]} />)
    const model = await screen.findByRole('link', { name: longModelName })
    expect(model).toHaveTextContent(longModelName)
    expect(model).toHaveAttribute(
      'href',
      '/pricing/lab%2Flarge-reasoning-model-2026-11-30-preview%3Aextended-context'
    )
    const vendor = screen.getByRole('link', { name: 'example labs' })
    const destination = new URL(
      vendor.getAttribute('href') ?? '',
      'https://example.invalid'
    )
    expect(destination.pathname).toBe('/pricing')
    expect(destination.searchParams.get('vendor')).toBe('Example Labs')
  })

  it('keeps supplied rank order and emphasizes actual top-three ranks instead of row positions', async () => {
    await renderRankings(<ModelLeaderboard rows={rankings} />)
    const rows = await screen.findAllByRole('listitem')
    expect(rows).toHaveLength(4)
    expect(
      rows.map((row) => within(row).getByText(/^\d+\.$/).textContent)
    ).toEqual(['1.', '3.', '7.', '12.'])
    expect(
      within(rows[0]).getByRole('link', { name: longModelName })
    ).toBeVisible()
    expect(
      within(rows[1]).getByRole('link', { name: 'reasoning-small' })
    ).toBeVisible()
    expect(
      within(rows[2]).getByRole('link', { name: 'multimodal-standard' })
    ).toBeVisible()
    expect(
      within(rows[3]).getByRole('link', { name: 'text-compact' })
    ).toBeVisible()
    expect(rows[0]).toHaveAttribute('data-top-rank', 'true')
    expect(rows[1]).toHaveAttribute('data-top-rank', 'true')
    expect(rows[2]).not.toHaveAttribute('data-top-rank', 'true')
    expect(rows[3]).not.toHaveAttribute('data-top-rank', 'true')
  })

  it('keeps positive, negative, and zero growth distinguishable without relying on color', async () => {
    await renderRankings(<ModelLeaderboard rows={rankings} limit={3} />)
    const rows = await screen.findAllByRole('listitem')
    expect(rows).toHaveLength(3)
    expect(within(rows[0]).getByText('↑12.4%')).toBeVisible()
    expect(within(rows[1]).getByText('↓3.2%')).toBeVisible()
    expect(within(rows[2]).getByText('0%')).toBeVisible()
  })

  it('leaves the leaderboard empty and shows the existing movement empty states when no records are available', async () => {
    await renderRankings(
      <>
        <ModelLeaderboard rows={[]} />
        <PulseSection movers={[]} droppers={[]} />
      </>
    )
    expect(
      await screen.findByText('No notable climbers right now')
    ).toBeVisible()
    expect(screen.getByText('No notable drops right now')).toBeVisible()
    expect(screen.queryAllByRole('listitem')).toHaveLength(0)
    expect(screen.queryAllByRole('link')).toHaveLength(0)
  })
})
