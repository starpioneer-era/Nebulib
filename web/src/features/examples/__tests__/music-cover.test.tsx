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
import { readFileSync } from 'node:fs'

import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { expect, it, vi } from 'vitest'

import { CreativeExamples } from '@/features/examples'

vi.mock('@/components/layout', () => ({
  PublicLayout: ({ children }: { children: ReactNode }) => children,
}))

it('fits each full poster above the player when switching music examples', async () => {
  const user = userEvent.setup()
  const styles = document.createElement('style')
  styles.textContent = readFileSync('src/styles/creative-examples.css', 'utf8')
  document.head.append(styles)
  try {
    render(<CreativeExamples />)
    await user.click(await screen.findByRole('tab', { name: 'Music' }))
    const panel = screen.getByRole('tabpanel')
    const choices = within(panel).getByRole('group', { name: 'Choose a piece' })
    for (const choice of within(choices).getAllByRole('button')) {
      await user.click(choice)
      const cover = panel.querySelector('.creative-sleeve img')
      expect(cover).toBeInstanceOf(HTMLImageElement)
      if (!(cover instanceof HTMLImageElement)) throw new Error('Missing cover')
      expect(getComputedStyle(cover).objectFit).toBe('contain')
      expect(cover).toHaveAttribute('width', '720')
      expect(cover).toHaveAttribute('height', '900')
    }
  } finally {
    styles.remove()
  }
})
