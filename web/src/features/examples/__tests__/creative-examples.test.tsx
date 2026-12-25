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

import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { afterEach, expect, it, vi } from 'vitest'

import { CreativeExamples } from '@/features/examples'

vi.mock('@/components/layout', () => ({
  PublicLayout: ({ children }: { children: ReactNode }) => children,
}))

vi.mock('@/hooks/use-sidebar-config', () => ({
  useIsSidebarModuleVisible: () => true,
}))

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

it('shows a visible swatch for each copyable color on the poster', async () => {
  const styles = document.createElement('style')
  styles.textContent = readFileSync('src/styles/creative-examples.css', 'utf8')
  document.head.append(styles)
  try {
    render(<CreativeExamples />)
    const colors = await screen.findAllByRole('button', {
      name: /^#[A-F0-9]{6}$/,
    })
    expect(colors).toHaveLength(3)
    for (const color of colors) {
      const swatch = color.querySelector('span')
      if (!swatch) throw new Error('Missing swatch')
      expect(swatch).toHaveStyle({ backgroundColor: color.textContent ?? '' })
      expect(
        Number.parseFloat(getComputedStyle(swatch).height)
      ).toBeGreaterThan(0)
    }
  } finally {
    styles.remove()
  }
})

it('opens the linked music cover with its matching prompt and player', async () => {
  render(<CreativeExamples tab='music' selectedCover='after-hours' />)
  expect(
    screen.getByRole('button', { name: 'After Hours', pressed: true })
  ).toBeVisible()
  expect(
    screen.getByLabelText('After Hours', { selector: 'audio' })
  ).toHaveAttribute('src', '/audio/after-hours-demo.mp3')
  expect(screen.getByText(/late-night jazz cue/)).toBeVisible()
  expect(screen.getByRole('button', { name: 'Play' })).toBeEnabled()
})

it('moves the record only during playback and resets it on track changes', async () => {
  const user = userEvent.setup()
  render(<CreativeExamples tab='music' />)
  const choices = within(
    screen.getByRole('group', { name: 'Choose a piece' })
  ).getAllByRole('button')
  const audio = screen.getByLabelText(choices[0].textContent?.trim() ?? '', {
    selector: 'audio',
  })
  const sleeve = audio.closest('.creative-sleeve')
  expect(sleeve).toHaveAttribute('data-playing', 'false')
  for (const event of ['waiting', 'pause', 'ended', 'error']) {
    fireEvent.playing(audio)
    expect(sleeve).toHaveAttribute('data-playing', 'true')
    fireEvent(audio, new Event(event))
    expect(sleeve).toHaveAttribute('data-playing', 'false')
  }
  fireEvent.playing(audio)
  await user.click(choices[1])
  expect(audio).not.toBeInTheDocument()
  expect(
    screen
      .getByLabelText(choices[1].textContent?.trim() ?? '', {
        selector: 'audio',
      })
      .closest('.creative-sleeve')
  ).toHaveAttribute('data-playing', 'false')
})

it('previews each work and copies its visible prompt without sending a generation request', async () => {
  const user = userEvent.setup()
  const fetchSpy = vi.fn()
  vi.stubGlobal('fetch', fetchSpy)
  const xhrSend = vi
    .spyOn(XMLHttpRequest.prototype, 'send')
    .mockImplementation(() => {})
  const root = createRootRoute()
  const examples = createRoute({
    getParentRoute: () => root,
    path: '/examples',
    component: CreativeExamples,
  })
  const playground = createRoute({
    getParentRoute: () => root,
    path: '/playground',
  })
  const router = createRouter({
    routeTree: root.addChildren([examples, playground]),
    history: createMemoryHistory({ initialEntries: ['/examples'] }),
    defaultPreload: false,
  })
  await router.load()
  render(<RouterProvider router={router} />)

  const tabs = await screen.findAllByRole('tab')
  expect(tabs.map((tab) => tab.textContent?.trim())).toEqual([
    'Poster',
    'Music',
    'Short fiction',
    'Prompt library',
  ])
  const poster = within(screen.getByRole('tabpanel'))
  await user.click(poster.getByRole('button', { name: '#F05436' }))
  expect(await navigator.clipboard.readText()).toBe('#F05436')
  await user.click(poster.getByRole('button', { name: 'Tide Table' }))
  expect(poster.queryByText('#F05436')).not.toBeInTheDocument()
  await user.click(
    poster.getByRole('button', { name: /Short fiction.*Low water/ })
  )
  expect(tabs[2]).toHaveAttribute('aria-selected', 'true')
  expect(screen.getByRole('heading', { name: 'Low water' })).toBeVisible()
  const prompts = new Set<string>()
  for (const tab of tabs.slice(0, 3)) {
    await user.click(tab)
    expect(tab).toHaveAttribute('aria-selected', 'true')
    const panel = screen.getByRole('tabpanel')
    const chooser = within(panel).getByRole('group', { name: 'Choose a piece' })
    const choices = within(chooser).getAllByRole('button')
    for (const choice of choices) {
      await user.click(choice)
      expect(choice).toHaveAttribute('aria-pressed', 'true')
      const write = within(panel).queryByRole('link', {
        name: 'Write my version',
      })
      if (tab.textContent === 'Short fiction') {
        const id =
          choice.textContent?.trim() === 'The return ticket'
            ? 'return-ticket'
            : 'low-water'
        expect(write).toHaveAttribute('href', `/playground?story=${id}`)
      } else {
        expect(write).not.toBeInTheDocument()
      }
      const studio = within(panel).queryByRole('button', {
        name: 'Use this layout',
      })
      expect(Boolean(studio)).toBe(
        choice.textContent?.trim() === 'Osmanthus cold brew'
      )
      if (tab.textContent === 'Music') {
        expect(
          within(panel).getByLabelText(choice.textContent?.trim() ?? '', {
            selector: 'audio',
          })
        ).toHaveAttribute('preload', 'none')
        expect(
          within(panel).getByRole('slider', { name: 'Playback position' })
        ).toBeVisible()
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
  expect(prompts.size).toBe(8)
  await user.click(tabs[3])
  const library = within(screen.getByRole('tabpanel'))
  for (const [name, id] of [
    ['Product copy', 'launch'],
    ['Meeting notes', 'meeting'],
    ['Code review', 'review'],
    ['Video script', 'video'],
  ]) {
    await user.click(library.getByRole('button', { name }))
    expect(
      library.getByRole('link', { name: 'Try in playground' })
    ).toHaveAttribute('href', `/playground?template=${id}`)
    await user.click(library.getByRole('button', { name: 'Copy prompt' }))
    const prompt = await navigator.clipboard.readText()
    expect(library.getByText(prompt)).toBeVisible()
  }
  expect(fetchSpy).not.toHaveBeenCalled()
  expect(xhrSend).not.toHaveBeenCalled()
})
