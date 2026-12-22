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
import {
  act,
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { SiteStyleProvider } from '@/context/site-style-provider'
import type { PricingData } from '@/features/pricing/types'
import { STATUS_QUERY_KEY } from '@/lib/status-query'
import { useAuthStore } from '@/stores/auth-store'

import { Capabilities } from '../components/sections/capabilities'
import { HomeFAQ } from '../components/sections/faq'

let queryClient: QueryClient
let desktopMedia: MediaQueryList & { matches: boolean }
let motionMedia: MediaQueryList & { matches: boolean }

beforeEach(() => {
  localStorage.clear()
  useAuthStore.getState().auth.setUser(null)
  queryClient = new QueryClient({
    defaultOptions: { queries: { enabled: false, retry: false } },
  })
  queryClient.setQueryData(STATUS_QUERY_KEY, {})
  queryClient.setQueryData<PricingData>(['pricing'], {
    success: true,
    data: [],
    vendors: [],
    group_ratio: {},
    usable_group: {},
    supported_endpoint: {},
    auto_groups: [],
  })
  desktopMedia = Object.assign(new EventTarget(), {
    matches: false,
    media: '(min-width: 960px)',
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
  })
  motionMedia = Object.assign(new EventTarget(), {
    matches: true,
    media: '(prefers-reduced-motion: reduce)',
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
  })
  const matchMedia = window.matchMedia.bind(window)
  vi.spyOn(window, 'matchMedia').mockImplementation((query) => {
    if (query === desktopMedia.media) return desktopMedia
    if (query === motionMedia.media) return motionMedia
    return matchMedia(query)
  })
})

afterEach(() => {
  cleanup()
  queryClient.clear()
  useAuthStore.getState().auth.setUser(null)
  vi.restoreAllMocks()
  localStorage.clear()
})

async function renderCapabilities(
  style: 'professional' | 'cartoon' | 'console' = 'console'
) {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  const router = createRouter({
    routeTree: createRootRoute({ component: Capabilities }),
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
}

describe('homepage exploration', () => {
  it('pauses capability motion with the keyboard and preserves that choice across tabs and system changes', async () => {
    motionMedia.matches = false
    const user = userEvent.setup()
    await renderCapabilities('professional')
    const textPanel = await screen.findByRole('tabpanel', {
      name: 'Text & code',
    })
    const pause = within(textPanel).getByRole('button', {
      name: 'Pause animation',
    })
    const textStage = textPanel.querySelector<HTMLDivElement>(
      `[id="${pause.getAttribute('aria-controls') ?? ''}"]`
    )
    expect(textPanel).toContainElement(textStage)
    expect(textStage).toHaveAttribute('data-motion', 'running')
    pause.focus()
    await user.keyboard('{Enter}')
    expect(textStage).toHaveAttribute('data-motion', 'paused')
    expect(
      within(textPanel).getByRole('button', { name: 'Resume animation' })
    ).toHaveFocus()

    await user.click(screen.getByRole('tab', { name: 'Images' }))
    const imagePanel = screen.getByRole('tabpanel', { name: 'Images' })
    const resume = within(imagePanel).getByRole('button', {
      name: 'Resume animation',
    })
    const imageStage = imagePanel.querySelector<HTMLDivElement>(
      `[id="${resume.getAttribute('aria-controls') ?? ''}"]`
    )
    expect(imagePanel).toContainElement(imageStage)
    expect(imageStage).toHaveAttribute('data-motion', 'paused')

    act(() => {
      motionMedia.matches = true
      motionMedia.dispatchEvent(new Event('change'))
    })
    expect(
      within(imagePanel).queryByRole('button', { name: 'Resume animation' })
    ).not.toBeInTheDocument()
    expect(imageStage).toHaveAttribute('data-motion', 'paused')
    act(() => {
      motionMedia.matches = false
      motionMedia.dispatchEvent(new Event('change'))
    })
    const restoredResume = within(imagePanel).getByRole('button', {
      name: 'Resume animation',
    })
    expect(imageStage).toHaveAttribute('data-motion', 'paused')
    restoredResume.focus()
    await user.keyboard(' ')
    expect(imageStage).toHaveAttribute('data-motion', 'running')
    expect(
      within(imagePanel).getByRole('button', { name: 'Pause animation' })
    ).toHaveFocus()
  })

  it('keeps capability artwork static when reduced motion is enabled initially or while running', async () => {
    await renderCapabilities('professional')
    const panel = await screen.findByRole('tabpanel', { name: 'Text & code' })
    const stage = panel.querySelector<HTMLDivElement>('[data-motion]')
    expect(stage).toHaveAttribute('data-motion', 'paused')
    expect(
      within(panel).queryByRole('button', { name: 'Pause animation' })
    ).not.toBeInTheDocument()
    expect(within(panel).getByAltText('')).toBeVisible()
    act(() => {
      motionMedia.matches = false
      motionMedia.dispatchEvent(new Event('change'))
    })
    expect(stage).toHaveAttribute('data-motion', 'running')
    expect(
      within(panel).getByRole('button', { name: 'Pause animation' })
    ).toBeVisible()
    act(() => {
      motionMedia.matches = true
      motionMedia.dispatchEvent(new Event('change'))
    })
    expect(stage).toHaveAttribute('data-motion', 'paused')
    expect(
      within(panel).queryByRole('button', { name: 'Pause animation' })
    ).not.toBeInTheDocument()
  })

  it('keeps model listings in the separate marketplace and links from each capability', async () => {
    queryClient.setQueryData<PricingData>(['pricing'], {
      success: true,
      data: [
        {
          id: 1,
          model_name: 'configured-text-model',
          quota_type: 0,
          model_ratio: 1,
          completion_ratio: 1,
          enable_groups: ['default'],
        },
      ],
      vendors: [],
      group_ratio: {},
      usable_group: {},
      supported_endpoint: {},
      auto_groups: [],
    })
    const user = userEvent.setup()
    await renderCapabilities('professional')
    const showcase = await screen.findByRole('region', {
      name: 'Text, images, audio, and video',
    })
    expect(showcase).toHaveAttribute('id', 'capabilities')
    expect(
      within(showcase).queryByRole('region', {
        name: 'Models on this platform',
      })
    ).not.toBeInTheDocument()
    expect(
      within(showcase).queryByRole('heading', { name: 'configured-text-model' })
    ).not.toBeInTheDocument()

    for (const [label, image] of [
      ['Text & code', 'text'],
      ['Images', 'images'],
      ['Audio', 'audio'],
      ['Video', 'video'],
    ]) {
      await user.click(screen.getByRole('tab', { name: label }))
      const panel = screen.getByRole('tabpanel', { name: label })
      const artwork = within(panel).getByAltText('')
      expect(artwork).toHaveAttribute(
        'src',
        `/images/capability-${image}-v1.png`
      )
      expect(artwork).toHaveAttribute('loading', 'lazy')
      expect(within(panel).queryByRole('img')).not.toBeInTheDocument()
      expect(
        within(panel).queryByText(
          'Models shown are examples. Availability depends on configured channels.'
        )
      ).not.toBeInTheDocument()
      expect(within(panel).queryByText(/^Example \/ /)).not.toBeInTheDocument()
      expect(
        within(panel).getByRole('button', { name: 'Models & pricing' })
      ).toHaveAttribute('href', '/pricing')
    }
  })

  it.each(['console', 'cartoon'] as const)(
    'keeps the %s capability section independent from the live catalog',
    async (style) => {
      await renderCapabilities(style)
      const panel = await screen.findByRole('tabpanel', { name: 'Text & code' })
      expect(within(panel).queryByAltText('')).not.toBeInTheDocument()
      expect(
        screen.queryByRole('region', { name: 'Models on this platform' })
      ).not.toBeInTheDocument()
      expect(within(panel).getByText('Hello, AI.')).toBeVisible()
      expect(within(panel).getByText(/^Example \/ /)).toBeVisible()
      expect(
        within(panel).getByText(
          'Models shown are examples. Availability depends on configured channels.'
        )
      ).toBeVisible()
      expect(
        within(panel).queryByRole('button', { name: 'Pause animation' })
      ).not.toBeInTheDocument()
    }
  )

  it.each([
    ['Images', 'Image generation and editing'],
    ['Audio', 'Speech recognition and synthesis'],
    ['Video', 'Video generation'],
  ])(
    'shows the matching capability when %s is selected',
    async (label, title) => {
      const user = userEvent.setup()
      await renderCapabilities()
      const original = await screen.findByRole('tab', { name: 'Text & code' })
      expect(original).toHaveAttribute('aria-selected', 'true')

      await user.click(screen.getByRole('tab', { name: label }))

      const panel = await screen.findByRole('tabpanel', {
        name: label,
      })
      expect(screen.getByRole('tab', { name: label })).toHaveAttribute(
        'aria-selected',
        'true'
      )
      expect(original).toHaveAttribute('aria-selected', 'false')
      expect(within(panel).getByRole('heading', { name: title })).toBeVisible()
      expect(
        screen.queryByRole('heading', {
          name: 'Text conversations and code generation',
        })
      ).not.toBeInTheDocument()
    }
  )

  it('moves focus and activates a capability with the keyboard', async () => {
    const user = userEvent.setup()
    await renderCapabilities()
    const original = await screen.findByRole('tab', { name: 'Text & code' })
    await user.tab()
    expect(original).toHaveFocus()

    await user.keyboard('{ArrowRight}')

    const images = screen.getByRole('tab', { name: 'Images' })
    expect(images).toHaveFocus()
    expect(original).toHaveAttribute('aria-selected', 'true')
    await user.keyboard('{Enter}')
    await waitFor(() => expect(images).toHaveAttribute('aria-selected', 'true'))
    expect(
      within(screen.getByRole('tabpanel', { name: 'Images' })).getByRole(
        'heading',
        { name: 'Image generation and editing' }
      )
    ).toBeVisible()
  })

  it.each([
    ['professional', true],
    ['professional', false],
    ['cartoon', true],
  ] as const)(
    'uses %s capability keyboard navigation at desktop=%s',
    async (style, desktop) => {
      desktopMedia.matches = desktop
      const user = userEvent.setup()
      await renderCapabilities(style)
      const original = await screen.findByRole('tab', { name: 'Text & code' })
      const tablist = screen.getByRole('tablist', {
        name: 'Model capabilities',
      })
      if (style === 'professional') {
        expect(tablist).toHaveAttribute('aria-orientation', 'horizontal')
      } else {
        expect(tablist).not.toHaveAttribute('aria-orientation', 'vertical')
      }
      await user.tab()
      expect(original).toHaveFocus()

      await user.keyboard('{ArrowRight}')
      const images = screen.getByRole('tab', { name: 'Images' })
      expect(images).toHaveFocus()
      expect(original).toHaveAttribute('aria-selected', 'true')
      expect(images).toHaveAttribute('aria-selected', 'false')
      await user.keyboard('{Enter}')

      expect(images).toHaveAttribute('aria-selected', 'true')
      const panel = screen.getByRole('tabpanel', { name: 'Images' })
      expect(
        within(panel).getByRole('heading', {
          name: 'Image generation and editing',
        })
      ).toBeVisible()
      const exampleNote = within(panel).queryByText(
        'Models shown are examples. Availability depends on configured channels.'
      )
      if (style === 'professional') {
        expect(exampleNote).not.toBeInTheDocument()
      } else {
        expect(exampleNote).toBeVisible()
      }
      expect(
        within(panel).getByRole('button', { name: 'Models & pricing' })
      ).toHaveAttribute('href', '/pricing')
    }
  )

  it.each([true, false])(
    'keeps professional capability motion paused through keyboard tab changes at desktop=%s',
    async (desktop) => {
      desktopMedia.matches = desktop
      motionMedia.matches = false
      const user = userEvent.setup()
      await renderCapabilities('professional')
      const textPanel = await screen.findByRole('tabpanel', {
        name: 'Text & code',
      })
      await user.click(
        within(textPanel).getByRole('button', { name: 'Pause animation' })
      )
      screen.getByRole('tab', { name: 'Text & code' }).focus()

      for (const label of ['Images', 'Audio', 'Video', 'Text & code']) {
        const selected = screen.getByRole('tab', { selected: true })
        await user.keyboard('{ArrowRight}')
        const next = screen.getByRole('tab', { name: label })
        expect(next).toHaveFocus()
        expect(selected).toHaveAttribute('aria-selected', 'true')
        expect(next).toHaveAttribute('aria-selected', 'false')

        await user.keyboard('{Enter}')
        const panel = screen.getByRole('tabpanel', { name: label })
        expect(next).toHaveAttribute('aria-selected', 'true')
        expect(panel).toBeVisible()
        expect(
          within(panel).getByRole('button', { name: 'Resume animation' })
        ).toBeVisible()
        expect(
          within(panel).queryByRole('button', { name: 'Pause animation' })
        ).not.toBeInTheDocument()
      }
    }
  )

  it('keeps the selected capability and keyboard focus when the professional layout becomes compact', async () => {
    desktopMedia.matches = true
    const user = userEvent.setup()
    await renderCapabilities('professional')
    const images = await screen.findByRole('tab', { name: 'Images' })
    await user.click(images)
    expect(
      screen.getByRole('tablist', { name: 'Model capabilities' })
    ).toHaveAttribute('aria-orientation', 'horizontal')

    act(() => {
      desktopMedia.matches = false
      desktopMedia.dispatchEvent(new Event('change'))
    })

    expect(
      screen.getByRole('tablist', { name: 'Model capabilities' })
    ).toHaveAttribute('aria-orientation', 'horizontal')
    expect(images).toHaveAttribute('aria-selected', 'true')
    expect(images).toHaveFocus()
    await user.keyboard('{ArrowRight}{Enter}')
    expect(screen.getByRole('tab', { name: 'Audio' })).toHaveFocus()
    expect(screen.getByRole('tabpanel', { name: 'Audio' })).toBeVisible()
  })

  it('opens and closes the credit subscription FAQ with the keyboard', async () => {
    const user = userEvent.setup()
    render(<HomeFAQ />)
    const first = screen.getByRole('button', {
      name: 'Can I try a model without writing code?',
    })
    expect(first).toHaveAttribute('aria-expanded', 'true')
    expect(
      screen.getByText(/^Open the playground, choose a model/)
    ).toBeVisible()
    const question = screen.getByRole('button', {
      name: 'Do credits include AI app subscriptions?',
    })
    const answer =
      'Credits pay for model requests made through this platform. Subscriptions to other AI apps are purchased separately from their providers.'
    expect(question).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText(answer)).not.toBeInTheDocument()

    await user.tab()
    expect(first).toHaveFocus()
    await user.tab()
    expect(question).toHaveFocus()
    await user.keyboard('{Enter}')

    expect(first).toHaveAttribute('aria-expanded', 'false')
    expect(question).toHaveAttribute('aria-expanded', 'true')
    expect(await screen.findByText(answer)).toBeVisible()

    await user.keyboard(' ')

    expect(question).toHaveAttribute('aria-expanded', 'false')
    await waitFor(() =>
      expect(screen.queryByText(answer)).not.toBeInTheDocument()
    )
    expect(question).toHaveFocus()
  })
})
