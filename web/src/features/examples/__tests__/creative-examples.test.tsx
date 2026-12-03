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
import type { ReactNode } from 'react'
import { afterEach, expect, it, vi } from 'vitest'

import { CreativeExamples } from '@/features/examples'

vi.mock('@/components/layout', () => ({
  PublicLayout: ({ children }: { children: ReactNode }) => children,
}))

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

it('previews each work and copies its visible prompt without sending a generation request', async () => {
  const user = userEvent.setup()
  const fetchSpy = vi.fn()
  vi.stubGlobal('fetch', fetchSpy)
  const xhrSend = vi
    .spyOn(XMLHttpRequest.prototype, 'send')
    .mockImplementation(() => {})
  render(<CreativeExamples />)

  const tabs = await screen.findAllByRole('tab')
  expect(tabs.map((tab) => tab.textContent?.trim())).toEqual([
    'Poster',
    'Music',
    'Short fiction',
  ])
  const prompts = new Set<string>()
  for (const tab of tabs) {
    await user.click(tab)
    expect(tab).toHaveAttribute('aria-selected', 'true')
    const panel = screen.getByRole('tabpanel')
    const chooser = within(panel).getByRole('group', { name: 'Choose a piece' })
    const choices = within(chooser).getAllByRole('button')
    for (const choice of choices) {
      await user.click(choice)
      expect(choice).toHaveAttribute('aria-pressed', 'true')
      if (tab.textContent === 'Music') {
        expect(
          within(panel).getByLabelText(choice.textContent?.trim() ?? '', {
            selector: 'audio',
          })
        ).toHaveAttribute('controls')
      }
      if (tab.textContent === 'Poster') {
        const fullSize = within(panel).getByRole('link', {
          name: /Open full-size poster/,
        })
        expect(within(fullSize).getByRole('img')).toHaveAttribute(
          'src',
          fullSize.getAttribute('href')
        )
      }
      if (tab.textContent === 'Short fiction') {
        expect(
          within(panel).getByRole('heading', {
            name: choice.textContent?.trim() ?? '',
          })
        ).toBeVisible()
      }
      await user.click(
        within(panel).getByRole('button', { name: 'Copy prompt' })
      )
      const prompt = await navigator.clipboard.readText()
      expect(prompt.trim()).not.toBe('')
      expect(
        within(panel).getByText(prompt.replaceAll(/\s+/g, ' ').trim())
      ).toBeVisible()
      prompts.add(prompt)
    }
  }
  expect(prompts.size).toBe(7)
  expect(fetchSpy).not.toHaveBeenCalled()
  expect(xhrSend).not.toHaveBeenCalled()
})
