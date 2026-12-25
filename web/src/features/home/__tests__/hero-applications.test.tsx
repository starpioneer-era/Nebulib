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
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { SiteStyleProvider } from '@/context/site-style-provider'
import { statusQueryOptions, type StatusData } from '@/lib/status-query'

import { BusinessHome } from '../components/sections/business-home'
import { Hero } from '../components/sections/hero'
import { AccountTools } from '../components/sections/platform-sections'

let queryClient: QueryClient

beforeEach(() => {
  localStorage.clear()
  queryClient = new QueryClient({
    defaultOptions: { queries: { enabled: false, retry: false } },
  })
  queryClient.setQueryData(statusQueryOptions.queryKey, {})
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})

afterEach(() => {
  cleanup()
  queryClient.clear()
  vi.restoreAllMocks()
  localStorage.clear()
})

async function renderHero(
  style: 'professional' | 'cartoon' | 'console',
  isAuthenticated = false,
  business: boolean | 'default' = false,
  initialUrl = '/',
  includeAccount = false
) {
  const rootRoute = createRootRoute()
  const homeRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/',
    component: () =>
      business ? (
        <>
          <BusinessHome
            isAuthenticated={isAuthenticated}
            defaultPlatform={business === 'default'}
          />
          {includeAccount && <AccountTools />}
        </>
      ) : (
        <Hero isAuthenticated={isAuthenticated} />
      ),
  })
  const destinations = [
    { path: '/sign-up', heading: 'Create account' },
    { path: '/dashboard', heading: 'Dashboard' },
    { path: '/keys', heading: 'Keys' },
    { path: '/pricing', heading: 'Model pricing' },
    { path: '/docs', heading: 'Documentation' },
    { path: '/examples', heading: 'Creative examples' },
    { path: '/playground', heading: 'Model playground' },
  ] as const
  const destinationRoutes = destinations.map((destination) =>
    createRoute({
      getParentRoute: () => rootRoute,
      path: destination.path,
      component: () => <h1>{destination.heading}</h1>,
    })
  )
  const router = createRouter({
    routeTree: rootRoute.addChildren([homeRoute, ...destinationRoutes]),
    history: createMemoryHistory({ initialEntries: [initialUrl] }),
  })
  await router.load()
  render(
    <QueryClientProvider client={queryClient}>
      <SiteStyleProvider defaultStyle={style}>
        <RouterProvider router={router} />
      </SiteStyleProvider>
    </QueryClientProvider>
  )
  await screen.findByRole('heading', { level: 1 })
}

describe('Hero primary navigation', () => {
  it.each(['professional', 'cartoon', 'console'] as const)(
    'hides supported applications in the %s hero while keeping its primary destinations accessible',
    async (style) => {
      const user = userEvent.setup()
      await renderHero(style)

      expect(
        screen.queryByRole('region', { name: 'Supported Applications' })
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole('link', { name: 'Cherry Studio' })
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole('link', { name: 'CC Switch' })
      ).not.toBeInTheDocument()

      const gallery = screen.getByRole('link', {
        name: 'Explore creative examples',
      })
      expect(gallery).toHaveAccessibleDescription(
        'Posters, music and short fiction'
      )
      expect(within(gallery).queryByRole('img')).not.toBeInTheDocument()

      const actionRole = style === 'professional' ? 'link' : 'button'
      const start = screen.getByRole(actionRole, { name: 'Create account' })
      const models = screen.getByRole(actionRole, {
        name: 'Models & pricing',
      })
      const docs = screen.getByRole(actionRole, { name: 'Read the docs' })
      expect(start).toHaveAttribute('href', '/sign-up')
      expect(models).toHaveAttribute('href', '/pricing')
      expect(docs).toHaveAttribute('href', '/docs')
      for (const destination of [start, models, docs]) {
        expect(destination).toBeVisible()
        expect(destination).not.toHaveAttribute('target')
      }

      start.focus()
      expect(start).toHaveFocus()
      await user.tab()
      expect(models).toHaveFocus()
      await user.tab()
      expect(docs).toHaveFocus()
    }
  )
})

describe('Professional hero scene navigation', () => {
  it('offers each destination once and puts the primary actions first', async () => {
    await renderHero('professional')
    expect(
      screen.getAllByRole('link').map((link) => link.getAttribute('href'))
    ).toEqual(['/sign-up', '/pricing', '/docs', '/playground', '/examples'])
  })

  it.each([
    { name: 'Explore creative examples', destination: 'Creative examples' },
    { name: 'Create account', destination: 'Create account' },
    { name: 'Models & pricing', destination: 'Model pricing' },
    { name: 'Read the docs', destination: 'Documentation' },
    { name: 'Playground', destination: 'Model playground' },
  ])(
    'reaches $destination by tabbing to $name and pressing Enter',
    async ({ name, destination }) => {
      const user = userEvent.setup()
      await renderHero('professional')
      for (const action of [
        'Create account',
        'Models & pricing',
        'Read the docs',
        'Playground',
        'Explore creative examples',
      ]) {
        await user.tab()
        expect(screen.getByRole('link', { name: action })).toHaveFocus()
        if (action === name) break
      }
      await user.keyboard('{Enter}')

      expect(
        await screen.findByRole('heading', { name: destination })
      ).toBeVisible()
    }
  )

  it('keeps keyboard navigation to the playground available while scene animation is paused', async () => {
    const matchMedia = window.matchMedia.bind(window)
    vi.spyOn(window, 'matchMedia').mockImplementation((query) => {
      const media = matchMedia(query)
      return query === '(prefers-reduced-motion: reduce)'
        ? { ...media, matches: false }
        : media
    })
    const user = userEvent.setup()
    await renderHero('professional')
    const figure = screen.getByRole('figure', {
      name: 'Routing illustration',
    })

    within(figure).getByRole('button', { name: 'Pause animation' }).focus()
    await user.keyboard('{Enter}')
    expect(
      within(figure).getByRole('button', { name: 'Resume animation' })
    ).toHaveFocus()
    await user.tab({ shift: true })
    expect(
      within(figure).getByRole('link', { name: 'Explore creative examples' })
    ).toHaveFocus()
    await user.tab({ shift: true })
    expect(
      within(figure).getByRole('link', { name: 'Playground' })
    ).toHaveFocus()
    await user.keyboard('{Enter}')

    expect(
      await screen.findByRole('heading', { name: 'Model playground' })
    ).toBeVisible()
  })

  it('opens the console instead of registration for an authenticated visitor', async () => {
    const user = userEvent.setup()
    await renderHero('professional', true)
    const figure = screen.getByRole('figure', {
      name: 'Routing illustration',
    })
    const consoleAction = within(figure).getByRole('link', {
      name: 'Open console',
    })

    expect(consoleAction).toHaveAttribute('href', '/dashboard')
    expect(
      within(figure).queryByRole('link', { name: 'Create account' })
    ).not.toBeInTheDocument()
    for (const [name, href] of [
      ['Models & pricing', '/pricing'],
      ['Read the docs', '/docs'],
      ['Playground', '/playground'],
    ]) {
      expect(within(figure).getByRole('link', { name })).toHaveAttribute(
        'href',
        href
      )
    }

    await user.tab()
    expect(consoleAction).toHaveFocus()
    await user.keyboard('{Enter}')

    expect(
      await screen.findByRole('heading', { name: 'Dashboard' })
    ).toBeVisible()
  })
})

describe('Business homepage', () => {
  it('switches cover, audio or colors and the copied prompt together without autoplay', async () => {
    const user = userEvent.setup()
    const pause = vi
      .spyOn(HTMLMediaElement.prototype, 'pause')
      .mockImplementation(() => {})
    await renderHero('professional', false, 'default')
    const section = screen.getByRole('region', {
      name: 'See the prompt behind the work',
    })
    const gallery = within(section)
    const train = gallery.getByRole('button', {
      name: 'Night Train',
      pressed: true,
    })
    const player = gallery.getByLabelText('Audio sample · Night Train')
    expect(player).toHaveAttribute('src', '/audio/night-train-demo.mp3')
    vi.spyOn(player as HTMLAudioElement, 'paused', 'get').mockReturnValue(false)
    fireEvent.playing(player)
    await user.click(
      gallery.getByRole('button', { name: 'Choose a piece · Night Train' })
    )
    expect(pause).not.toHaveBeenCalled()
    await user.click(gallery.getByRole('button', { name: 'Tide Table' }))
    expect(pause).toHaveBeenCalledOnce()
    expect(section).toHaveAttribute('data-playing', 'false')
    expect(section.querySelector('audio')).toBeNull()
    expect(gallery.getByText('Poster · Tide Table')).toBeVisible()
    expect(gallery.getByRole('group', { name: 'Color' })).toBeVisible()
    await user.click(gallery.getByRole('button', { name: 'Copy prompt' }))
    expect(await navigator.clipboard.readText()).toMatch(
      /coastal survey poster/
    )
    const jazz = gallery.getByRole('button', { name: 'After Hours' })
    jazz.focus()
    await user.keyboard('{Enter}')
    expect(jazz).toHaveFocus()
    expect(jazz).toHaveAttribute('aria-pressed', 'true')
    expect(
      gallery.getByLabelText('Audio sample · After Hours')
    ).toHaveAttribute('src', '/audio/after-hours-demo.mp3')
    await user.click(gallery.getByRole('button', { name: 'Copy prompt' }))
    expect(await navigator.clipboard.readText()).toMatch(/late-night jazz/)
    await user.click(train)
    expect(pause).toHaveBeenCalledOnce()
    expect(
      gallery.getByLabelText('Audio sample · Night Train')
    ).not.toHaveAttribute('autoplay')
    expect(gallery.getByText(/Compose a short instrumental/)).toBeVisible()
  })

  it('moves the next cover into the middle on a center click and lets the controls select any piece', async () => {
    const user = userEvent.setup()
    await renderHero('professional', false, 'default')
    const gallery = within(
      screen.getByRole('region', { name: 'See the prompt behind the work' })
    )
    function center(name: string) {
      const cover = gallery.getByRole('button', { name, pressed: true })
      expect(cover).toHaveAttribute('data-position', 'center')
      expect(
        gallery.getByRole('button', { name: `Choose a piece · ${name}` })
      ).toHaveAttribute('aria-current', 'true')
      return cover
    }
    await user.click(center('Night Train'))
    await user.click(center('After Hours'))
    center('Tide Table')
    expect(gallery.getByText('Poster · Tide Table')).toBeVisible()
    await user.click(gallery.getByRole('button', { name: 'Previous' }))
    center('After Hours')
    await user.click(gallery.getByRole('button', { name: 'Next' }))
    center('Tide Table')
    await user.click(
      gallery.getByRole('button', { name: 'Choose a piece · Night Train' })
    )
    center('Night Train')
    expect(
      gallery.getByLabelText('Audio sample · Night Train')
    ).toHaveAttribute('src', '/audio/night-train-demo.mp3')
  })

  it('swipes the artwork once per gesture, ignores vertical scrolling and links to the selected work', async () => {
    await renderHero('professional', false, 'default')
    const gallery = within(
      screen.getByRole('region', { name: 'See the prompt behind the work' })
    )
    const details = gallery.getByRole('link', { name: 'View this example' })
    function swipe(dx: number, dy: number, cancel = false) {
      const cover = gallery.getByRole('button', { pressed: true })
      const start = {
        pointerId: 7,
        pointerType: 'touch',
        isPrimary: true,
        button: 0,
        clientX: 180,
        clientY: 120,
      }
      const end = { ...start, clientX: 180 + dx, clientY: 120 + dy }
      fireEvent.pointerDown(cover, start)
      fireEvent.pointerMove(cover, end)
      if (cancel) fireEvent.pointerCancel(cover, end)
      else fireEvent.pointerUp(cover, end)
    }
    swipe(-18, 105)
    swipe(-130, 0, true)
    expect(details).toHaveAttribute(
      'href',
      '/examples?tab=music&cover=night-train'
    )
    swipe(-120, 7)
    expect(
      gallery.getByRole('button', { name: 'After Hours', pressed: true })
    ).toBeVisible()
    expect(details).toHaveAttribute(
      'href',
      '/examples?tab=music&cover=after-hours'
    )
    swipe(-132, -6)
    expect(details).toHaveAttribute(
      'href',
      '/examples?tab=poster&cover=tide-table'
    )
    expect(gallery.queryByRole('slider')).toBeNull()
    swipe(91, 3)
    expect(
      gallery.getByRole('button', { name: 'After Hours', pressed: true })
    ).toBeVisible()
  })

  it('shows track duration before loading, seeks by keyboard, and resets the player on cover change', async () => {
    const user = userEvent.setup()
    await renderHero('professional', false, 'default')
    const gallery = within(
      screen.getByRole('region', { name: 'See the prompt behind the work' })
    )
    const player = gallery.getByLabelText<HTMLAudioElement>(
      'Audio sample · Night Train'
    )
    expect(gallery.getByText('0:14')).toBeVisible()
    const seek = gallery.getByRole('slider', { name: 'Playback position' })
    seek.focus()
    await user.keyboard('{ArrowRight}')
    expect(player.currentTime).toBeGreaterThan(0)
    await user.click(gallery.getByRole('button', { name: 'Mute' }))
    expect(player.muted).toBe(true)
    await user.click(gallery.getByRole('button', { name: 'Unmute' }))
    expect(player.muted).toBe(false)
    fireEvent.playing(player)
    expect(gallery.getByRole('button', { name: 'Pause' })).toBeVisible()
    fireEvent.error(player)
    expect(gallery.getByText('Audio playback failed')).toBeVisible()
    expect(gallery.getByRole('button', { name: 'Retry' })).toBeEnabled()
    await user.click(gallery.getByRole('button', { name: 'After Hours' }))
    expect(gallery.queryByText('Audio playback failed')).toBeNull()
    expect(gallery.getByText('0:19')).toBeVisible()
    expect(gallery.getByRole('slider')).toHaveValue('0')
  })

  it('recovers from failed playback and lets the user pause a buffering track', async () => {
    const user = userEvent.setup()
    await renderHero('professional', false, 'default')
    const gallery = within(
      screen.getByRole('region', { name: 'See the prompt behind the work' })
    )
    const audio = gallery.getByLabelText<HTMLAudioElement>(
      'Audio sample · Night Train'
    )
    const play = vi
      .spyOn(audio, 'play')
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue(undefined)
    const pause = vi.spyOn(audio, 'pause').mockImplementation(() => {})
    const reload = vi.spyOn(audio, 'load').mockImplementation(() => {})
    fireEvent.waiting(audio)
    await user.click(gallery.getByRole('button', { name: 'Play' }))
    await user.click(await gallery.findByRole('button', { name: 'Retry' }))
    expect(reload).toHaveBeenCalledOnce()
    expect(play).toHaveBeenCalledTimes(2)
    expect(gallery.queryByText('Audio playback failed')).toBeNull()
    fireEvent.playing(audio)
    audio.currentTime = 6
    fireEvent.timeUpdate(audio)
    expect(gallery.getByText('0:06')).toBeVisible()
    const paused = vi.spyOn(audio, 'paused', 'get').mockReturnValue(false)
    fireEvent.waiting(audio)
    await user.click(gallery.getByRole('button', { name: 'Pause' }))
    expect(pause).toHaveBeenCalledOnce()
    paused.mockReturnValue(true)
    expect(gallery.getByRole('button', { name: 'Play' })).toBeEnabled()
  })

  it('only shows the record when the sample actually plays and returns to posters on pause or end', async () => {
    await renderHero('professional', false, 'default')
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'After Hours' }))
    const player = screen.getByLabelText('Audio sample · After Hours')
    const gallery = screen.getByRole('region', {
      name: 'See the prompt behind the work',
    })
    expect(player).not.toHaveAttribute('autoplay')
    expect(gallery).not.toHaveAttribute('data-playing', 'true')
    for (const stop of ['pause', 'ended', 'waiting', 'error']) {
      fireEvent.playing(player)
      expect(gallery).toHaveAttribute('data-playing', 'true')
      fireEvent(player, new Event(stop))
      expect(gallery).not.toHaveAttribute('data-playing', 'true')
    }
  })

  it('pauses the scene, keeps manual controls and resumes with the selected image', async () => {
    const original = window.matchMedia.bind(window)
    vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
      ...original(query),
      matches: false,
    }))
    const user = userEvent.setup()
    await renderHero('professional', false, 'default')
    const pause = screen.getByRole('button', { name: 'Pause animation' })
    pause.focus()
    await user.keyboard('{Enter}')
    const resume = screen.getByRole('button', { name: 'Resume animation' })
    expect(resume).toHaveFocus()
    await user.click(screen.getByRole('button', { name: 'Image' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Images.'
    )
    expect(screen.getByRole('button', { name: 'Image' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    expect(resume.closest('section')).toHaveAttribute('data-paused', 'true')
    await user.click(resume)
    expect(pause).toHaveAccessibleName('Pause animation')
    expect(pause.closest('section')).not.toHaveAttribute('data-paused', 'true')
  })

  it('keeps manual scene selection available without autoplay for reduced motion', async () => {
    const user = userEvent.setup()
    await renderHero('professional', false, 'default')
    expect(
      screen.queryByRole('button', { name: 'Pause animation' })
    ).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Video' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Video.'
    )
  })

  it('lets guests change the default opening by keyboard without leaving the catalog', async () => {
    const user = userEvent.setup()
    await renderHero('professional', false, 'default')
    const panel = screen
      .getByRole('heading', { level: 1 })
      .closest<HTMLElement>('.platform-opening')
    if (!panel) throw new Error('Missing platform opening')
    const intro = within(panel)
    expect(intro.getByRole('heading')).toHaveTextContent('One API. Text.')
    expect(intro.getByRole('link', { name: 'Get API key' })).toHaveAttribute(
      'href',
      '/sign-up'
    )
    expect(intro.getByRole('link', { name: 'Explore models' })).toHaveAttribute(
      'href',
      '/pricing'
    )
    expect(
      intro.getByRole('button', { name: 'Text', pressed: true })
    ).toBeVisible()
    for (const [name, title] of [
      ['Image', 'Images.'],
      ['Video', 'Video.'],
      ['Text', 'Text.'],
    ]) {
      const control = intro.getByRole('button', { name })
      control.focus()
      await user.keyboard('{Enter}')
      expect(control).toHaveFocus()
      expect(control).toHaveAttribute('aria-pressed', 'true')
      expect(intro.getByRole('heading')).toHaveTextContent(title)
    }
    expect(panel.nextElementSibling).toBe(
      document.querySelector('#marketplace')
    )
  })

  it('links signed-in users directly to their keys on the default page', async () => {
    await renderHero('professional', true, 'default')
    expect(screen.getByRole('link', { name: 'Get API key' })).toHaveAttribute(
      'href',
      '/keys'
    )
  })

  it('shows the catalog and creative samples without switching the hero', async () => {
    await renderHero(
      'professional',
      false,
      true,
      '/?layout=business&view=platform'
    )
    expect(screen.queryByRole('tab', { name: 'Audio processing' })).toBeNull()
    const intro = screen
      .getByRole('heading', { level: 1 })
      .closest('.platform-opening')
    expect(intro).toContainElement(screen.getByText('API formats'))
    expect(intro?.nextElementSibling).toBe(
      document.querySelector('#marketplace')
    )
    for (const category of ['text', 'images', 'audio', 'video']) {
      expect(
        document.querySelector(
          `#marketplace a[href="/pricing?category=${category}"]`
        )
      ).toBeVisible()
    }
    expect(
      screen.getByRole('link', { name: 'View this example' })
    ).toHaveAttribute('href', '/examples?tab=music&cover=night-train')
    expect(
      screen.getByRole('link', { name: /Model rankings/ })
    ).toHaveAttribute('href', '/rankings')
    expect(document.querySelector('audio')).toHaveAttribute('preload', 'none')
  })
  it('shows catalog counts and copies the prompt for the featured track', async () => {
    const user = userEvent.setup()
    queryClient.setQueryData(['pricing'], {
      success: true,
      data: [
        { model_name: 'voice-a', output_modalities: ['audio'] },
        { model_name: 'voice-b', supported_endpoint_types: ['audio-speech'] },
      ],
      vendors: [],
    })
    await renderHero(
      'professional',
      false,
      true,
      '/?layout=business&view=platform'
    )
    expect(
      document.querySelector('#marketplace a[href="/pricing?category=audio"]')
    ).toHaveTextContent('2 models')
    const prompt = screen.getByText(
      /Compose a short instrumental for a late train/
    )
    expect(prompt).toHaveAttribute('aria-hidden', 'false')
    await user.click(screen.getByRole('button', { name: 'Copy prompt' }))
    expect(await navigator.clipboard.readText()).toBe(prompt.textContent)
  })
  it('pairs the site logo and name above the platform headline', async () => {
    await renderHero(
      'professional',
      false,
      true,
      '/?layout=business&view=platform'
    )
    const headline = screen.getByRole('heading', { level: 1 })
    const header = headline.closest('header')
    expect(header?.querySelector('img')).toHaveAttribute('src', '/logo.png')
    expect(header?.querySelector('img')).toHaveAttribute('alt', '')
    expect(header?.querySelector('strong')).toHaveTextContent('nebulib')
    expect(headline).toHaveTextContent('One API.')
  })
  it('identifies the destination of each gateway link before navigation', async () => {
    await renderHero(
      'professional',
      false,
      true,
      '/?layout=business&view=platform'
    )
    for (const [name, href] of [
      [/Unified API.*Read the docs/, '/docs#api-setup'],
      [
        /Multi-channel routing.*Read the docs/,
        '/docs?doc=guide%2Fconsole%2Fchannel-management',
      ],
      [/Request logs.*View logs/, '/usage-logs'],
    ] as const) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', href)
    }
  })
  it('keeps the platform headline fixed while changing previews and pricing destinations', async () => {
    const user = userEvent.setup()
    queryClient.setQueryData(['pricing'], {
      success: true,
      data: [{ model_name: 'model-1', vendor_id: 7 }],
      vendors: [
        { id: 7, name: 'Listed provider' },
        { id: 8, name: 'Unlisted provider' },
      ],
    })
    await renderHero(
      'professional',
      false,
      true,
      '/?layout=business&view=switch'
    )
    const heading = screen.getByRole('heading', { level: 1 })
    expect(screen.getByText('Listed provider')).toBeVisible()
    expect(screen.queryByText('Unlisted provider')).toBeNull()
    expect(
      screen.getByRole('link', { name: 'Get an API key' })
    ).toHaveAttribute('href', '/sign-up')
    await user.click(screen.getByRole('tab', { name: /Claude/ }))
    for (const [label, category] of [
      ['Image generation', 'images'],
      ['Audio processing', 'audio'],
      ['Video generation', 'video'],
      ['Text generation', 'text'],
    ]) {
      await user.click(screen.getByRole('tab', { name: label }))
      expect(screen.getByRole('heading', { level: 1 })).toBe(heading)
      if (category !== 'text') {
        expect(
          screen.getByRole('link', { name: 'Creative examples' })
        ).toHaveAttribute('href', '/examples')
      }
      expect(
        screen.getByRole('link', {
          name: /^(Text|Audio|Video|Image) models and pricing$/,
        })
      ).toHaveAttribute('href', `/pricing?category=${category}`)
    }
    expect(screen.getByRole('tab', { name: /Claude/ })).toHaveAttribute(
      'aria-selected',
      'true'
    )
  })
  it('does not present private cached providers as a public catalog', async () => {
    queryClient.setQueryData<StatusData>(statusQueryOptions.queryKey, {
      HeaderNavModules: JSON.stringify({
        pricing: { enabled: true, requireAuth: true },
      }),
    })
    queryClient.setQueryData(['pricing'], {
      success: true,
      data: [
        { model_name: 'model-1', vendor_id: 5, output_modalities: ['audio'] },
      ],
      vendors: [{ id: 5, name: 'Private provider' }],
    })
    await renderHero(
      'professional',
      false,
      true,
      '/?layout=business&view=platform'
    )
    expect(screen.queryByText('Private provider')).toBeNull()
    expect(screen.queryByText('model-1')).toBeNull()
    expect(
      screen.queryByRole('heading', { name: 'Featured model prices' })
    ).toBeNull()
    expect(
      document.querySelector('#marketplace a[href="/pricing?category=audio"]')
    ).not.toHaveTextContent('1 model')
    expect(screen.getByText('API formats')).toBeVisible()
  })
  it('switches local studio previews in place and remembers the text model', async () => {
    const user = userEvent.setup()
    await renderHero(
      'professional',
      false,
      true,
      '/?layout=business&view=studio'
    )
    await user.click(screen.getByRole('tab', { name: /Claude/ }))
    const choose = async (name: string) => {
      const tab = screen.getByRole('tab', { name })
      await user.click(tab)
      expect(tab).toHaveAttribute('aria-selected', 'true')
    }
    await choose('Images')
    expect(screen.getByRole('img', { name: 'Night Train' })).toBeVisible()
    expect(
      screen.getByRole('link', { name: 'Models & pricing' })
    ).toHaveAttribute('href', '/pricing?category=images')
    await user.click(screen.getByRole('button', { name: 'Copy prompt' }))
    expect(await navigator.clipboard.readText()).toContain('23:48')
    await choose('Audio')
    expect(document.querySelector('audio')).toHaveAttribute(
      'src',
      '/audio/night-train-demo.mp3'
    )
    await choose('Video')
    expect(document.querySelector('audio')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Resume animation' }))
    expect(
      screen.getByRole('button', { name: 'Pause animation' })
    ).toBeVisible()
    await choose('Text & code')
    expect(screen.getByRole('tab', { name: /Claude/ })).toHaveAttribute(
      'aria-selected',
      'true'
    )
  })
  it.each(['product', 'brand'])(
    'copies the active %s example as valid JSON without sending a request',
    async (view) => {
      const user = userEvent.setup()
      await renderHero(
        'professional',
        false,
        true,
        `/?layout=business&view=${view}&art=flow`
      )
      expect(
        screen.getByRole('link', { name: 'Read the docs' })
      ).toHaveAttribute('href', '/docs')
      expect(
        screen.getByRole('link', { name: 'Models & pricing' })
      ).toHaveAttribute('href', '/pricing')
      await user.click(screen.getByRole('tab', { name: /Claude/ }))
      await user.click(
        screen.getByRole('button', { name: 'Copy request body' })
      )
      expect(JSON.parse(await navigator.clipboard.readText())).toEqual({
        model: 'claude-sonnet-4-5',
        messages: [
          { role: 'user', content: 'Write a tagline for a night train.' },
        ],
      })
    }
  )

  it.each(['product', 'brand'])(
    'routes account holders directly to API keys in the %s preview',
    async (view) => {
      await renderHero(
        'professional',
        true,
        true,
        `/?layout=business&view=${view}`
      )
      expect(
        screen.getByRole('link', { name: 'Manage API keys' })
      ).toHaveAttribute('href', '/keys')
    }
  )

  it.each(['flow', 'glass'])(
    'keeps %s artwork separate from the interactive demo',
    async (art) => {
      await renderHero(
        'professional',
        false,
        true,
        `/?layout=business&art=${art}`
      )
      expect(document.querySelector(`[data-art="${art}"]`)).toHaveAttribute(
        'aria-hidden',
        'true'
      )
      await userEvent.setup().click(screen.getByRole('tab', { name: /Gemini/ }))
      expect(screen.getByText('gemini-2.5-flash')).toBeVisible()
    }
  )

  it('keeps the original business layout available without artwork', async () => {
    await renderHero('professional', false, true)
    expect(document.querySelector('[data-art]')).toBeNull()
  })

  it('updates the local sample when switching providers', async () => {
    const user = userEvent.setup()
    await renderHero('professional', false, true)
    expect(screen.getByText('Local demo')).toBeVisible()
    expect(screen.getByText('gpt-4o')).toBeVisible()
    await user.click(screen.getByRole('tab', { name: /Claude/ }))
    expect(screen.getByText('claude-sonnet-4-5')).toBeVisible()
    expect(
      screen.getByText('The last train out. The first light in.')
    ).toBeVisible()
    await user.click(screen.getByRole('tab', { name: /Gemini/ }))
    expect(screen.getByText('gemini-2.5-flash')).toBeVisible()
    expect(
      screen.getByRole('link', { name: 'Create account' })
    ).toHaveAttribute('href', '/sign-up')
    expect(screen.getByRole('link', { name: /Images/ })).toHaveAttribute(
      'href',
      '/pricing?category=images'
    )
  })

  it('opens the dashboard for signed-in users', async () => {
    await renderHero('professional', true, true)
    expect(screen.getByRole('link', { name: 'Open console' })).toHaveAttribute(
      'href',
      '/dashboard'
    )
  })
})

describe('Platform home walkthrough', () => {
  const path = '/?layout=business&view=platform'
  it('replays the selected sample and copies only the current request JSON', async () => {
    const media = window.matchMedia.bind(window)
    vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
      ...media(query),
      matches: false,
    }))
    const user = userEvent.setup()
    await renderHero('professional', false, true, path)
    await user.click(screen.getByRole('tab', { name: /Gemini/ }))
    const play = screen.getByRole('button', { name: 'Replay example' })
    await user.click(play)
    expect(play).toHaveFocus()
    expect(
      screen.getByText('Let the night take you somewhere new.', {
        selector: '.sr-only',
      })
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Copy request body' }))
    expect(JSON.parse(await navigator.clipboard.readText()).model).toBe(
      'gemini-2.5-flash'
    )
  })
  it('shows only listed models in request order with links to their pricing', async () => {
    queryClient.setQueryData(['pricing'], {
      success: true,
      vendors: [],
      group_ratio: { default: 1 },
      model_order: { requests: ['private', 'fast', 'large', 'other', 'last'] },
      data: ['last', 'large', 'other', 'fast'].map((model_name) => ({
        model_name,
        quota_type: 0,
        model_ratio: 1,
        completion_ratio: 2,
        enable_groups: ['default'],
      })),
    })
    await renderHero('professional', false, true, path)
    const rates = within(
      await screen.findByRole('region', { name: 'Popular model prices' })
    )
    const links = rates.getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/pricing/fast',
      '/pricing/large',
      '/pricing/other',
    ])
    expect(await within(links[0]).findByText('Input')).toBeVisible()
    expect(within(links[0]).getByText('Output')).toBeVisible()
  })
  it('explains units without quoting a price for an empty catalog and switches the wallet example locally', async () => {
    queryClient.setQueryData(['pricing'], {
      success: true,
      data: [],
      vendors: [],
    })
    const user = userEvent.setup()
    await renderHero('professional', false, true, path, true)
    expect(screen.queryByRole('button', { name: 'Replay example' })).toBeNull()
    expect(
      screen.getByText('Fall asleep in one city. Wake up in another.')
    ).toBeVisible()
    expect(screen.getByText('How model pricing works')).toBeVisible()
    const preview = within(
      screen.getByRole('region', { name: 'Wallet example' })
    )
    expect(preview.getByRole('tab', { name: 'After top-up' })).toHaveAttribute(
      'aria-selected',
      'true'
    )
    await user.click(preview.getByRole('tab', { name: 'After API usage' }))
    expect(preview.getByRole('tabpanel')).toHaveTextContent('28.5')
    expect(screen.getByRole('link', { name: 'Open wallet' })).toHaveAttribute(
      'href',
      '/wallet'
    )
  })
})
