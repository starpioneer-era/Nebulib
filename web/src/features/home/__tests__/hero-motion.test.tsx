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
import { act, cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { SiteStyleProvider } from '@/context/site-style-provider'
import { statusQueryOptions } from '@/lib/status-query'

import { Hero } from '../components/sections/hero'

let queryClient: QueryClient
let motionMedia: MediaQueryList & { matches: boolean }

beforeEach(() => {
  localStorage.clear()
  queryClient = new QueryClient({
    defaultOptions: { queries: { enabled: false, retry: false } },
  })
  queryClient.setQueryData(statusQueryOptions.queryKey, {})
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  motionMedia = Object.assign(new EventTarget(), {
    matches: false,
    media: '(prefers-reduced-motion: reduce)',
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
  })
  const matchMedia = window.matchMedia.bind(window)
  vi.spyOn(window, 'matchMedia').mockImplementation((query) =>
    query === motionMedia.media ? motionMedia : matchMedia(query)
  )
})

afterEach(() => {
  cleanup()
  queryClient.clear()
  vi.restoreAllMocks()
  localStorage.clear()
})

async function renderHero(
  style: 'cartoon' | 'console' | 'professional' = 'cartoon'
) {
  const router = createRouter({
    routeTree: createRootRoute({ component: Hero }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await router.load()
  render(
    <QueryClientProvider client={queryClient}>
      <SiteStyleProvider defaultStyle={style}>
        <RouterProvider router={router} />
      </SiteStyleProvider>
    </QueryClientProvider>
  )
  return screen.findByRole('figure', { name: 'Routing illustration' })
}

describe('Hero illustration motion', () => {
  it.each(['cartoon', 'professional'] as const)(
    'pauses and resumes the %s illustration with the keyboard while retaining focus',
    async (style) => {
      const user = userEvent.setup()
      const figure = await renderHero(style)
      const pause = within(figure).getByRole('button', {
        name: 'Pause animation',
      })
      const stage = figure.querySelector<HTMLDivElement>(
        `[id="${pause.getAttribute('aria-controls') ?? ''}"]`
      )
      expect(figure).toContainElement(stage)
      expect(stage).toHaveAttribute('data-motion', 'running')

      pause.focus()
      expect(pause).toHaveFocus()
      await user.keyboard('{Enter}')

      const resume = within(figure).getByRole('button', {
        name: 'Resume animation',
      })
      expect(stage).toHaveAttribute('data-motion', 'paused')
      expect(resume).toHaveFocus()
      if (style === 'professional') {
        for (const name of [
          'Create account',
          'Models & pricing',
          'Read the docs',
          'Playground',
        ]) {
          const action = within(figure).getByRole('link', { name })
          expect(action).toBeVisible()
          expect(action).toBeEnabled()
        }
      }
      await user.keyboard(' ')

      expect(stage).toHaveAttribute('data-motion', 'running')
      expect(
        within(figure).getByRole('button', { name: 'Pause animation' })
      ).toHaveFocus()
    }
  )

  it.each(['cartoon', 'professional'] as const)(
    'starts with a static %s illustration when the system prefers reduced motion',
    async (style) => {
      motionMedia.matches = true
      const figure = await renderHero(style)

      expect(figure.querySelector('[data-motion]')).toHaveAttribute(
        'data-motion',
        'paused'
      )
      expect(
        within(figure).queryByRole('button', {
          name: /^(Pause|Resume) animation$/,
        })
      ).not.toBeInTheDocument()
      if (style === 'professional') {
        for (const [name, href] of [
          ['Create account', '/sign-up'],
          ['Models & pricing', '/pricing'],
          ['Read the docs', '/docs'],
          ['Playground', '/playground'],
        ]) {
          const action = within(figure).getByRole('link', { name })
          expect(action).toBeVisible()
          expect(action).toBeEnabled()
          expect(action).toHaveAttribute('href', href)
        }
      } else {
        expect(within(figure).getByText('New API')).toBeVisible()
        expect(within(figure).getByText('Your application')).toBeVisible()
      }
    }
  )

  it.each(['cartoon', 'professional'] as const)(
    'reacts to system motion changes without losing the manually paused %s choice',
    async (style) => {
      const user = userEvent.setup()
      const figure = await renderHero(style)
      const pause = within(figure).getByRole('button', {
        name: 'Pause animation',
      })
      const stage = figure.querySelector<HTMLDivElement>(
        `[id="${pause.getAttribute('aria-controls') ?? ''}"]`
      )

      act(() => {
        motionMedia.matches = true
        motionMedia.dispatchEvent(new Event('change'))
      })
      expect(stage).toHaveAttribute('data-motion', 'paused')
      expect(
        within(figure).queryByRole('button', {
          name: /^(Pause|Resume) animation$/,
        })
      ).not.toBeInTheDocument()
      if (style === 'professional') {
        expect(
          within(figure).getByRole('link', { name: 'Playground' })
        ).toBeEnabled()
      }

      act(() => {
        motionMedia.matches = false
        motionMedia.dispatchEvent(new Event('change'))
      })
      expect(stage).toHaveAttribute('data-motion', 'running')
      await user.click(
        within(figure).getByRole('button', { name: 'Pause animation' })
      )

      act(() => {
        motionMedia.matches = true
        motionMedia.dispatchEvent(new Event('change'))
      })
      act(() => {
        motionMedia.matches = false
        motionMedia.dispatchEvent(new Event('change'))
      })
      expect(stage).toHaveAttribute('data-motion', 'paused')
      expect(
        within(figure).getByRole('button', { name: 'Resume animation' })
      ).toBeVisible()
    }
  )

  it('does not add cartoon animation controls to the console style', async () => {
    const figure = await renderHero('console')

    expect(within(figure).queryByRole('button')).not.toBeInTheDocument()
    expect(within(figure).getByText('New API')).toBeVisible()
  })
})
