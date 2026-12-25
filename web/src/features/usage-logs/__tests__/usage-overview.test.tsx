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
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import { UsageOverview } from '../components/usage-overview'
import { LOG_TYPE_ENUM } from '../constants'
import { summarizeUsage } from '../lib/usage-summary'

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}))
afterEach(cleanup)
const first = {
  id: 1,
  created_at: 50,
  type: LOG_TYPE_ENUM.CONSUME,
  model_name: 'alpha',
  quota: 100,
  prompt_tokens: 6,
  completion_tokens: 12,
}
const rows = [
  first,
  { ...first, id: 2, created_at: 30, model_name: 'beta', quota: 170 },
  { ...first, id: 3, type: LOG_TYPE_ENUM.ERROR, quota: 9999 },
  { ...first, id: 4, type: LOG_TYPE_ENUM.REFUND },
  { ...first, id: 5 },
]
it('orders requests without changing table order and counts only consumption', () => {
  const summary = summarizeUsage(rows)
  expect(summary.samples.map((point) => point.id)).toEqual([2, 1, 5])
  expect(summary.total).toBe(54)
  expect(summary.models).toEqual([
    ['alpha', 200],
    ['beta', 170],
  ])
  expect(rows[0]).toBe(first)
})
it('removes all cost and graph details in privacy mode', () => {
  const props = { rows, errorsOnly: false, onChange: vi.fn() }
  const view = render(<UsageOverview {...props} visible />)
  expect(screen.getByText('alpha')).toBeVisible()
  expect(screen.getByRole('img')).toBeVisible()
  view.rerender(<UsageOverview {...props} visible={false} />)
  expect(screen.queryByTitle('alpha')).toBeNull()
  expect(screen.queryByRole('img')).toBeNull()
  expect(screen.queryByText('54')).toBeNull()
  expect(screen.getByRole('button', { name: 'Errors only' })).toBeEnabled()
})
