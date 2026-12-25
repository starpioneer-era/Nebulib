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

import { ApiKeysSummary } from '../components/api-keys-summary'
import { API_KEY_STATUS as status } from '../constants'

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}))
afterEach(cleanup)
it('counts only the displayed statuses and clears the summary on an empty result', () => {
  const view = render(
    <ApiKeysSummary
      statuses={[
        status.ENABLED,
        status.EXPIRED,
        status.ENABLED,
        status.EXHAUSTED,
      ]}
    />
  )
  expect(screen.getByText('Current page')).toBeVisible()
  expect(
    screen.getAllByRole('listitem').map((item) => item.textContent)
  ).toEqual(['Enabled 2', 'Disabled 0', 'Expired 1', 'Exhausted 1'])
  view.rerender(<ApiKeysSummary statuses={[]} />)
  expect(screen.queryByRole('list')).not.toBeInTheDocument()
})
