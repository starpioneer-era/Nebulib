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
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createInstance } from 'i18next'
import { I18nextProvider } from 'react-i18next'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import zh from '@/i18n/locales/zh.json'
import { api } from '@/lib/api'
import { statusQueryOptions } from '@/lib/status-query'
import { useAuthStore } from '@/stores/auth-store'
import { useSystemConfigStore } from '@/stores/system-config-store'

import { DocsPage } from '../index'
import {
  upstreamArticleOptions,
  upstreamIndexOptions,
  type DocsLanguage,
  type UpstreamDocIndex,
} from '../lib/upstream-docs'

let queryClient: QueryClient
let mobile: boolean

const englishIndex: UpstreamDocIndex = {
  revision: 'test-docs-revision',
  repository: 'https://github.com/QuantumNous/new-api-docs',
  license: 'CC0-1.0',
  defaultId: 'index',
  groups: [
    {
      id: 'introduction',
      title: 'Introduction',
      pages: [
        {
          id: 'index',
          title: 'Project quickstart',
          description: 'Configure the gateway and send your first request.',
          file: 'articles/index.json',
          sourceUrl: 'https://docs.newapi.pro/en/docs',
        },
        {
          id: 'guide/channels',
          title: 'Channel configuration',
          description: 'Configure upstream providers.',
          file: 'articles/guide/channels.json',
          sourceUrl: 'https://docs.newapi.pro/en/docs/guide/channels',
        },
      ],
    },
  ],
}

const chineseIndex: UpstreamDocIndex = {
  ...englishIndex,
  groups: [
    {
      id: 'introduction',
      title: '介绍',
      pages: [
        {
          ...englishIndex.groups[0].pages[0],
          title: '项目快速开始',
          description: '配置网关并发送第一条请求。',
          sourceUrl: 'https://docs.newapi.pro/zh/docs',
        },
        {
          ...englishIndex.groups[0].pages[1],
          title: '渠道配置',
          description: '配置上游服务商。',
          sourceUrl: 'https://docs.newapi.pro/zh/docs/guide/channels',
        },
      ],
    },
  ],
}

const englishContent = [
  '## First request\n\nOriginal project setup instructions.\n\n[Configure a channel](/docs?doc=guide%2Fchannels)\n\n| Field | Value |\n| --- | --- |\n| Model | YOUR_MODEL |\n\n```json\n{"model":"YOUR_MODEL"}\n```',
  '## Provider configuration\n\nOriginal channel instructions.\n\n[Return to quickstart](/docs?doc=index)',
]

beforeEach(() => {
  mobile = false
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
  queryClient.setQueryData(['notice'], { success: true, data: '' })
  queryClient.setQueryData(statusQueryOptions.queryKey, {})
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  vi.spyOn(HTMLElement.prototype, 'scrollIntoView').mockImplementation(() => {})
  vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
    matches:
      (query === '(min-width: 768px)' && !mobile) ||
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
  useAuthStore.setState(useAuthStore.getInitialState(), true)
  useSystemConfigStore.setState(useSystemConfigStore.getInitialState(), true)
  window.localStorage.clear()
})

function preloadDocumentation(
  language: DocsLanguage,
  index: UpstreamDocIndex,
  contents: string[]
) {
  queryClient.setQueryData(upstreamIndexOptions(language).queryKey, index)
  index.groups[0].pages.forEach((page, position) => {
    if (contents[position]) {
      queryClient.setQueryData(
        upstreamArticleOptions(language, page, index.revision).queryKey,
        { content: contents[position] }
      )
    }
  })
}

async function renderReader(initialEntry = '/docs?doc=index') {
  const language = createInstance()
  await language.init({
    lng: 'en',
    fallbackLng: 'en',
    resources: {
      en: { translation: {} },
      zhCN: { translation: zh.translation },
    },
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
  const history = createMemoryHistory({ initialEntries: [initialEntry] })
  const router = createRouter({
    routeTree: rootRoute.addChildren([docsRoute]),
    history,
  })
  await router.load()
  render(
    <I18nextProvider i18n={language}>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </I18nextProvider>
  )
  await screen.findByRole('searchbox', { name: 'Search documentation' })
  return { language, history }
}

describe('Original documentation reader', () => {
  it('defaults to the site quickstart even when the project index is cached', async () => {
    preloadDocumentation('en', englishIndex, englishContent)
    await renderReader('/docs')
    expect(screen.getByRole('region', { name: 'Quickstart' })).toBeVisible()
    expect(
      screen.queryByRole('region', { name: 'Project quickstart' })
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Quickstart', current: 'page' })
    ).toBeVisible()
    expect(
      screen.getByRole('link', { name: 'Original documentation' })
    ).toHaveAttribute('href', 'https://docs.newapi.pro/en')
    const group = screen.getByRole('button', { name: 'Introduction' })
    expect(group).toHaveAttribute('aria-expanded', 'false')
  })

  it('keeps the site quickstart readable when the project index fails', async () => {
    queryClient.setQueryDefaults(['upstream-docs'], { enabled: true })
    vi.spyOn(api, 'get').mockRejectedValue(new Error('Index unavailable'))
    await renderReader('/docs')
    await waitFor(() =>
      expect(
        queryClient.getQueryState(upstreamIndexOptions('en').queryKey)?.status
      ).toBe('error')
    )
    expect(screen.getByRole('region', { name: 'Quickstart' })).toBeVisible()
    expect(
      screen.getByRole('alert', { name: 'Project documentation' })
    ).toBeVisible()
    expect(screen.getByRole('button', { name: 'Retry' })).toBeEnabled()
    expect(
      screen.getByRole('link', { name: 'Original documentation' })
    ).toBeVisible()
  })

  it('identifies the pending project directory without replacing the site quickstart', async () => {
    queryClient.setQueryDefaults(['upstream-docs'], { enabled: true })
    vi.spyOn(api, 'get').mockImplementation(() => new Promise(() => {}))
    await renderReader('/docs')
    expect(screen.getByRole('region', { name: 'Quickstart' })).toBeVisible()
    expect(
      screen.getByRole('status', { name: 'Project documentation' })
    ).toHaveTextContent('Loading...')
  })

  it.each([false, true])(
    'retries the failed project directory while keeping Quickstart readable (mobile: %s)',
    async (isMobile) => {
      mobile = isMobile
      queryClient.setQueryDefaults(['upstream-docs'], { enabled: true })
      const request = vi
        .spyOn(api, 'get')
        .mockRejectedValue(new Error('Index unavailable'))
      const user = userEvent.setup()
      const { history } = await renderReader('/docs')
      if (mobile) {
        await user.click(
          screen.getByRole('button', { name: 'Documentation contents' })
        )
      }
      const notice = await screen.findByRole('alert', {
        name: 'Project documentation',
      })
      expect(
        within(notice).getByText('Documentation could not be loaded')
      ).toBeVisible()
      expect(screen.getByRole('region', { name: 'Quickstart' })).toBeVisible()
      let finishRetry!: (value: { data: UpstreamDocIndex }) => void
      request.mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            finishRetry = resolve
          })
      )
      const retry = within(notice).getByRole('button', { name: 'Retry' })
      retry.focus()
      await user.keyboard('{Enter}')
      expect(
        within(notice).getByRole('button', { name: 'Retrying…' })
      ).toBeDisabled()
      expect(screen.getByRole('region', { name: 'Quickstart' })).toBeVisible()
      await act(async () => {
        finishRetry({ data: englishIndex })
      })
      expect(
        await screen.findByRole('button', { name: 'Introduction' })
      ).toBeVisible()
      expect(
        screen.queryByRole('alert', { name: 'Project documentation' })
      ).not.toBeInTheDocument()
      expect(screen.getByRole('region', { name: 'Quickstart' })).toBeVisible()
      expect(history.location.pathname).toBe('/docs')
      expect(history.location.search).toBe('')
      expect(history.location.hash).toBe('')
    }
  )

  it('jumps within a long article without losing the selected project document', async () => {
    const user = userEvent.setup()
    preloadDocumentation('en', englishIndex, [
      `${englishContent[0]}\n\n## Client options\n\nChoose a client.`,
      englishContent[1],
    ])
    const { history } = await renderReader()
    const trigger = await screen.findByRole('button', { name: 'On this page' })
    const heading = screen.getByRole('heading', { name: 'Client options' })
    expect(
      screen.getByRole('progressbar', { name: 'Reading progress' })
    ).toBeInTheDocument()
    await user.click(trigger)
    await user.click(
      await screen.findByRole('menuitem', { name: 'Client options' })
    )
    await waitFor(() => expect(history.location.hash).toBe('#client-options'))
    expect(history.location.search).toContain('doc=index')
    expect(screen.getByRole('heading', { name: 'Client options' })).toBe(
      heading
    )
  })

  it('opens an explicitly linked project article with its source and formatted content', async () => {
    preloadDocumentation('en', englishIndex, englishContent)
    await renderReader()
    const article = screen.getByRole('region', { name: 'Project quickstart' })
    expect(
      within(article).getByText('Original project setup instructions.')
    ).toBeVisible()
    expect(within(article).getByRole('table')).toBeVisible()
    expect(within(article).getByText('{"model":"YOUR_MODEL"}')).toBeVisible()
    const source = within(article).getByRole('link', {
      name: 'Read the original',
    })
    expect(source).toHaveAttribute('href', 'https://docs.newapi.pro/en/docs')
    expect(source).toHaveAttribute('target', '_blank')
    expect(source).toHaveAttribute('rel', 'noopener noreferrer')
    expect(
      within(article).getByText(/Content from New API documentation/)
    ).toBeVisible()
    expect(
      screen.queryByRole('region', { name: 'Quickstart' })
    ).not.toBeInTheDocument()
  })

  it('uses directory and article links to navigate locally and restores back and forward history', async () => {
    const user = userEvent.setup()
    preloadDocumentation('en', englishIndex, englishContent)
    const { history } = await renderReader()
    const directory = screen.getByRole('navigation', {
      name: 'Documentation topics',
    })
    const channels = within(directory).getByRole('link', {
      name: 'Channel configuration',
    })
    channels.focus()
    await user.keyboard('{Enter}')
    const article = await screen.findByRole('region', {
      name: 'Channel configuration',
    })
    expect(
      within(article).getByText('Original channel instructions.')
    ).toBeVisible()
    expect(
      within(directory).getByRole('link', { name: 'Channel configuration' })
    ).toHaveAttribute('aria-current', 'page')
    const backLink = within(article).getByRole('link', {
      name: 'Return to quickstart',
    })
    expect(backLink).not.toHaveAttribute('target')
    await user.click(backLink)
    expect(
      await screen.findByRole('region', { name: 'Project quickstart' })
    ).toBeVisible()
    expect(history.location.search).toContain('doc=index')
    await act(async () => {
      history.back()
    })
    expect(
      await screen.findByRole('region', { name: 'Channel configuration' })
    ).toBeVisible()
    await act(async () => {
      history.forward()
    })
    expect(
      await screen.findByRole('region', { name: 'Project quickstart' })
    ).toBeVisible()
  })

  it('shows no matching article for an empty search and restores the selected document when cleared', async () => {
    const user = userEvent.setup()
    preloadDocumentation('en', englishIndex, englishContent)
    await renderReader('/docs?doc=guide%2Fchannels')
    await user.type(
      screen.getByRole('searchbox'),
      'no-document-with-this-title'
    )
    expect(screen.getByText('No matching topics')).toBeVisible()
    expect(
      screen.queryByRole('region', { name: 'Channel configuration' })
    ).not.toBeInTheDocument()
    const directory = screen.getByRole('navigation', {
      name: 'Documentation topics',
    })
    expect(within(directory).queryAllByRole('link')).toHaveLength(0)
    await user.click(screen.getAllByRole('button', { name: 'Clear search' })[0])
    expect(screen.getByRole('searchbox')).toHaveValue('')
    expect(
      await screen.findByRole('region', { name: 'Channel configuration' })
    ).toBeVisible()
    await user.type(screen.getByRole('searchbox'), 'Project quickstart')
    expect(
      await screen.findByRole('region', { name: 'Project quickstart' })
    ).toBeVisible()
    expect(within(directory).getAllByRole('link')).toHaveLength(1)
  })

  it('keeps the selected document ID when the language switches to Chinese', async () => {
    preloadDocumentation('en', englishIndex, englishContent)
    preloadDocumentation('zh', chineseIndex, [
      '项目原文说明。',
      '中文渠道配置原文。',
    ])
    const { language, history } = await renderReader(
      '/docs?doc=guide%2Fchannels'
    )
    await act(async () => {
      await language.changeLanguage('zhCN')
    })
    const article = await screen.findByRole('region', { name: '渠道配置' })
    expect(within(article).getByText('中文渠道配置原文。')).toBeVisible()
    expect(
      within(article).getByRole('link', { name: '阅读原文' })
    ).toHaveAttribute('href', 'https://docs.newapi.pro/zh/docs/guide/channels')
    expect(history.location.search).toContain('doc=guide%2Fchannels')
    expect(
      screen.queryByText('Original channel instructions.')
    ).not.toBeInTheDocument()
  })

  it('expands the mobile directory and closes it after choosing an article', async () => {
    mobile = true
    const user = userEvent.setup()
    preloadDocumentation('en', englishIndex, englishContent)
    await renderReader()
    const toggle = screen.getByRole('button', {
      name: 'Documentation contents',
    })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(
      screen.queryByRole('navigation', { name: 'Documentation topics' })
    ).not.toBeInTheDocument()
    await user.click(toggle)
    const directory = screen.getByRole('navigation', {
      name: 'Documentation topics',
    })
    await user.click(
      within(directory).getByRole('link', { name: 'Channel configuration' })
    )
    expect(
      await screen.findByRole('region', { name: 'Channel configuration' })
    ).toBeVisible()
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(
      screen.queryByRole('navigation', { name: 'Documentation topics' })
    ).not.toBeInTheDocument()
  })

  it('offers the original article and recovers with Retry when its local content request fails', async () => {
    const user = userEvent.setup()
    preloadDocumentation('en', englishIndex, [])
    queryClient.setQueryDefaults(['upstream-doc-article'], { enabled: true })
    const request = vi
      .spyOn(api, 'get')
      .mockRejectedValue(new Error('Document unavailable'))
    await renderReader()
    expect(
      await screen.findByText('Documentation could not be loaded')
    ).toBeVisible()
    const article = screen.getByRole('region', { name: 'Project quickstart' })
    expect(
      within(article).getByRole('link', { name: 'Read the original' })
    ).toHaveAttribute('href', 'https://docs.newapi.pro/en/docs')
    request.mockResolvedValue({ data: { content: englishContent[0] } })
    await user.click(within(article).getByRole('button', { name: 'Retry' }))
    expect(
      await within(article).findByText('Original project setup instructions.')
    ).toBeVisible()
    expect(
      screen.queryByText('Documentation could not be loaded')
    ).not.toBeInTheDocument()
  })

  it('keeps an unknown document unavailable instead of showing another article', async () => {
    preloadDocumentation('en', englishIndex, englishContent)
    await renderReader('/docs?doc=does-not-exist')
    expect(
      screen.getByText('This article is unavailable in the selected language.')
    ).toBeVisible()
    expect(
      screen.queryByRole('region', { name: 'Project quickstart' })
    ).not.toBeInTheDocument()
    const directory = screen.getByRole('navigation', {
      name: 'Documentation topics',
    })
    expect(
      within(directory).queryAllByRole('link', { current: 'page' })
    ).toHaveLength(0)
    expect(
      screen.getByRole('link', { name: 'Original documentation' })
    ).toHaveAttribute('href', 'https://docs.newapi.pro/en')
  })

  it('recovers the directory with Retry after the documentation index fails to load', async () => {
    const user = userEvent.setup()
    queryClient.setQueryDefaults(['upstream-docs'], { enabled: true })
    const request = vi
      .spyOn(api, 'get')
      .mockRejectedValue(new Error('Index unavailable'))
    await renderReader()
    expect(
      await screen.findByText('Documentation could not be loaded')
    ).toBeVisible()
    expect(
      screen.getByRole('link', { name: 'Original documentation' })
    ).toBeVisible()
    queryClient.setQueryData(
      upstreamArticleOptions(
        'en',
        englishIndex.groups[0].pages[0],
        englishIndex.revision
      ).queryKey,
      { content: englishContent[0] }
    )
    request.mockResolvedValue({ data: englishIndex })
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    await waitFor(() =>
      expect(
        screen.getByRole('region', { name: 'Project quickstart' })
      ).toBeVisible()
    )
    expect(
      screen.queryByText('Documentation could not be loaded')
    ).not.toBeInTheDocument()
  })
})
