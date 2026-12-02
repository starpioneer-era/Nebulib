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
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createInstance } from 'i18next'
import { I18nextProvider } from 'react-i18next'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { api } from '@/lib/api'
import { statusQueryOptions } from '@/lib/status-query'
import { useAuthStore } from '@/stores/auth-store'
import { useSystemConfigStore } from '@/stores/system-config-store'

import { DocsPage } from '../index'
import {
  upstreamArticleOptions,
  upstreamIndexOptions,
  type UpstreamDocIndex,
} from '../lib/upstream-docs'

const index: UpstreamDocIndex = {
  revision: 'revision-current',
  repository: 'https://github.com/QuantumNous/new-api-docs',
  license: 'CC0-1.0',
  defaultId: 'index',
  groups: [
    {
      id: 'guide',
      title: 'Project guides',
      pages: [
        {
          id: 'index',
          title: 'Guide overview',
          description: '',
          file: 'articles/index.json',
          sourceUrl: 'https://docs.newapi.pro/en/docs',
        },
        {
          id: 'channels',
          title: 'Channel guide',
          description: '',
          file: 'articles/channels.json',
          sourceUrl: 'https://docs.newapi.pro/en/docs/channels',
        },
        {
          id: 'models',
          title: 'Model guide',
          description: '',
          file: 'articles/models.json',
          sourceUrl: 'https://docs.newapi.pro/en/docs/models',
        },
      ],
    },
  ],
}

const channelPage = index.groups[0].pages[1]
const articlePath = '/docs-upstream/en/articles/channels.json'
let queryClient: QueryClient

beforeEach(() => {
  window.localStorage.clear()
  useAuthStore.setState(useAuthStore.getInitialState(), true)
  useSystemConfigStore.setState(
    { ...useSystemConfigStore.getInitialState(), loading: false },
    true
  )
  queryClient = new QueryClient({
    defaultOptions: {
      queries: { enabled: false, retry: false, retryDelay: 0 },
    },
  })
  queryClient.setQueryDefaults(['upstream-doc-article'], { enabled: true })
  queryClient.setQueryData(['notice'], { success: true, data: '' })
  queryClient.setQueryData(statusQueryOptions.queryKey, {})
  queryClient.setQueryData(upstreamIndexOptions('en').queryKey, index)
  queryClient.setQueryData(
    upstreamArticleOptions('en', index.groups[0].pages[0], index.revision)
      .queryKey,
    { content: 'Overview remains readable.' }
  )
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  vi.spyOn(HTMLElement.prototype, 'scrollIntoView').mockImplementation(() => {})
  vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
    matches:
      query === '(min-width: 768px)' ||
      query === '(prefers-reduced-motion: reduce)',
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(() => false),
  }))
})

afterEach(() => {
  queryClient.clear()
  vi.useRealTimers()
  useAuthStore.setState(useAuthStore.getInitialState(), true)
  useSystemConfigStore.setState(useSystemConfigStore.getInitialState(), true)
  window.localStorage.clear()
})

async function renderDocumentation() {
  const language = createInstance()
  await language.init({
    lng: 'en',
    fallbackLng: 'en',
    resources: { en: { translation: {} } },
    interpolation: { escapeValue: false },
  })
  const rootRoute = createRootRoute({ component: Outlet })
  const docsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/docs',
    validateSearch: (search: Record<string, unknown>) => ({
      doc: typeof search.doc === 'string' ? search.doc : undefined,
    }),
    component: DocsPage,
  })
  const router = createRouter({
    routeTree: rootRoute.addChildren([docsRoute]),
    history: createMemoryHistory({ initialEntries: ['/docs?doc=index'] }),
  })
  await router.load()
  const view = render(
    <I18nextProvider i18n={language}>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </I18nextProvider>
  )
  await screen.findByText('Overview remains readable.')
  return view
}

describe('Documentation intent prefetch', () => {
  it('requests only the hovered article after 100ms and ignores short pointer crossings', async () => {
    const request = vi
      .spyOn(api, 'get')
      .mockResolvedValue({ data: { content: 'Channel content.' } })
    await renderDocumentation()
    const directory = screen.getByRole('navigation', {
      name: 'Documentation topics',
    })
    const link = within(directory).getByRole('link', { name: 'Channel guide' })
    vi.useFakeTimers()
    expect(request).not.toHaveBeenCalled()
    fireEvent.mouseEnter(link)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(99)
    })
    expect(request).not.toHaveBeenCalled()
    fireEvent.mouseLeave(link)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(101)
    })
    expect(request).not.toHaveBeenCalled()
    fireEvent.pointerDown(link)
    fireEvent.focus(link)
    fireEvent.pointerUp(link)
    expect(request).not.toHaveBeenCalled()
    fireEvent.mouseEnter(link)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(100)
    })
    expect(request).toHaveBeenCalledTimes(1)
    expect(request).toHaveBeenCalledWith(
      articlePath,
      expect.objectContaining({ skipAuthRefresh: true })
    )
    expect(screen.getByText('Overview remains readable.')).toBeVisible()
  })

  it('prefetches a keyboard-focused document and reuses its cache for subsequent hover and focus', async () => {
    const user = userEvent.setup()
    const request = vi
      .spyOn(api, 'get')
      .mockResolvedValue({ data: { content: 'Channel content.' } })
    await renderDocumentation()
    const directory = screen.getByRole('navigation', {
      name: 'Documentation topics',
    })
    const current = within(directory).getByRole('link', {
      name: 'Guide overview',
    })
    current.focus()
    expect(request).not.toHaveBeenCalled()
    await user.tab()
    const next = within(directory).getByRole('link', { name: 'Channel guide' })
    expect(next).toHaveFocus()
    await waitFor(() =>
      expect(
        queryClient.getQueryData(
          upstreamArticleOptions('en', channelPage, index.revision).queryKey
        )
      ).toEqual({ content: 'Channel content.' })
    )
    expect(request).toHaveBeenCalledTimes(1)
    current.focus()
    await user.tab()
    vi.useFakeTimers()
    fireEvent.mouseEnter(next)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(100)
    })
    fireEvent.mouseLeave(next)
    fireEvent.mouseEnter(current)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(100)
    })
    expect(request).toHaveBeenCalledTimes(1)
  })

  it('uses the current language and revision rather than reusing another snapshot', async () => {
    const request = vi
      .spyOn(api, 'get')
      .mockResolvedValue({ data: { content: 'Current English snapshot.' } })
    queryClient.setQueryData(
      upstreamArticleOptions('en', channelPage, 'revision-old').queryKey,
      { content: 'Outdated English content.' }
    )
    queryClient.setQueryData(
      upstreamArticleOptions('zh', channelPage, index.revision).queryKey,
      { content: '中文内容。' }
    )
    await renderDocumentation()
    const link = within(
      screen.getByRole('navigation', { name: 'Documentation topics' })
    ).getByRole('link', { name: 'Channel guide' })
    vi.useFakeTimers()
    fireEvent.mouseEnter(link)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(100)
    })
    expect(request).toHaveBeenCalledWith(articlePath, expect.anything())
    expect(
      queryClient.getQueryData(
        upstreamArticleOptions('en', channelPage, index.revision).queryKey
      )
    ).toEqual({ content: 'Current English snapshot.' })
  })

  it('cancels a pending hover prefetch when the directory unmounts', async () => {
    const request = vi
      .spyOn(api, 'get')
      .mockResolvedValue({ data: { content: 'Channel content.' } })
    const view = await renderDocumentation()
    const link = within(
      screen.getByRole('navigation', { name: 'Documentation topics' })
    ).getByRole('link', { name: 'Channel guide' })
    vi.useFakeTimers()
    fireEvent.mouseEnter(link)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(50)
    })
    view.unmount()
    await act(async () => {
      await vi.advanceTimersByTimeAsync(100)
    })
    expect(request).not.toHaveBeenCalled()
  })

  it('loads a cold clicked article without waiting for hover intent', async () => {
    const user = userEvent.setup({ skipHover: true })
    const request = vi
      .spyOn(api, 'get')
      .mockResolvedValue({ data: { content: 'Cold click content.' } })
    await renderDocumentation()
    const link = within(
      screen.getByRole('navigation', { name: 'Documentation topics' })
    ).getByRole('link', { name: 'Channel guide' })
    await user.click(link)
    expect(await screen.findByText('Cold click content.')).toBeVisible()
    expect(request).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('region', { name: 'Channel guide' })).toBeVisible()
  })

  it('keeps prefetch failure quiet and preserves click loading and explicit Retry', async () => {
    const request = vi
      .spyOn(api, 'get')
      .mockRejectedValue(new Error('Article unavailable'))
    await renderDocumentation()
    const link = within(
      screen.getByRole('navigation', { name: 'Documentation topics' })
    ).getByRole('link', { name: 'Channel guide' })
    vi.useFakeTimers()
    fireEvent.mouseEnter(link)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(101)
    })
    expect(
      queryClient.getQueryState(
        upstreamArticleOptions('en', channelPage, index.revision).queryKey
      )?.status
    ).toBe('error')
    expect(
      screen.queryByText('Documentation could not be loaded')
    ).not.toBeInTheDocument()
    expect(screen.getByText('Overview remains readable.')).toBeVisible()
    vi.useRealTimers()
    fireEvent.click(link)
    expect(
      await screen.findByText('Documentation could not be loaded')
    ).toBeVisible()
    request.mockResolvedValue({
      data: { content: 'Recovered channel content.' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByText('Recovered channel content.')).toBeVisible()
    expect(
      screen.queryByText('Documentation could not be loaded')
    ).not.toBeInTheDocument()
  })
})
