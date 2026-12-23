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
import { statusQueryOptions, type StatusData } from '@/lib/status-query'
import { useAuthStore } from '@/stores/auth-store'
import { useSystemConfigStore } from '@/stores/system-config-store'

import { DocsPage } from '../index'

vi.mock('@/components/ai-elements/code-block', () => ({
  CodeBlock: (props: { code: string }) => (
    <pre aria-label='Model request example'>{props.code}</pre>
  ),
  CodeBlockCopyButton: () => null,
}))

let queryClient: QueryClient

beforeEach(() => {
  window.localStorage.clear()
  useAuthStore.setState(useAuthStore.getInitialState(), true)
  useSystemConfigStore.setState(
    {
      ...useSystemConfigStore.getInitialState(),
      loading: false,
    },
    true
  )
  queryClient = new QueryClient({
    defaultOptions: { queries: { enabled: false, retry: false } },
  })
  queryClient.setQueryData(['notice'], { success: true, data: '' })
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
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
  vi.spyOn(HTMLElement.prototype, 'scrollIntoView').mockImplementation(() => {})
})

afterEach(() => {
  queryClient.clear()
  useAuthStore.setState(useAuthStore.getInitialState(), true)
  useSystemConfigStore.setState(useSystemConfigStore.getInitialState(), true)
  window.localStorage.clear()
})

async function renderDocumentation(
  status: StatusData = {},
  initialEntry = '/docs#quickstart'
) {
  queryClient.setQueryData<StatusData>(statusQueryOptions.queryKey, status)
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

describe('Documentation center', () => {
  it.each(['/docs', '/docs#quickstart', '/docs#unknown-topic'])(
    'shows only Quickstart for %s and keeps setup actions on the site',
    async (initialEntry) => {
      await renderDocumentation({}, initialEntry)
      const topics = screen.getByRole('navigation', {
        name: 'Documentation topics',
      })
      const topicTargets = [
        ['Quickstart', 'quickstart'],
        ['API setup', 'api-setup'],
        ['Client setup', 'clients'],
        ['Billing guide', 'billing'],
        ['Troubleshooting', 'troubleshooting'],
      ]
      expect(within(topics).getAllByRole('link')).toHaveLength(5)
      for (const [name, id] of topicTargets) {
        expect(within(topics).getByRole('link', { name })).toHaveAttribute(
          'href',
          `/docs#${id}`
        )
      }
      expect(
        within(topics).getByRole('link', { name: 'Quickstart' })
      ).toHaveAttribute('aria-current', 'page')
      expect(screen.getAllByRole('region')).toHaveLength(1)
      const quickstart = screen.getByRole('region', { name: 'Quickstart' })
      expect(
        within(quickstart).getByRole('link', {
          name: 'View models and pricing',
        })
      ).toHaveAttribute('href', '/pricing')
      expect(
        within(quickstart).getByRole('link', { name: 'Open wallet' })
      ).toHaveAttribute('href', '/wallet')
      expect(
        within(quickstart).getByRole('link', { name: 'Manage API keys' })
      ).toHaveAttribute('href', '/keys')
    }
  )

  it('lets a reader copy the site base URL directly from Quickstart', async () => {
    const user = userEvent.setup()
    await renderDocumentation({
      server_address: 'https://gateway.example/relay/?source=ignore',
    })
    const guide = screen.getByRole('region', { name: 'Quickstart' })
    await user.click(
      within(guide).getByRole('button', { name: 'Copy API base URL' })
    )
    expect(await navigator.clipboard.readText()).toBe(
      'https://gateway.example/relay/v1'
    )
  })

  it('keeps next steps available on mobile and preserves the selected model', async () => {
    const user = userEvent.setup()
    vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(() => false),
    }))
    const { history } = await renderDocumentation(
      {},
      '/docs?model=example-model'
    )
    const nextSteps = await screen.findByRole('navigation', {
      name: 'Next steps',
    })
    expect(
      screen.getByRole('button', { name: 'Documentation contents' })
    ).toHaveAttribute('aria-expanded', 'false')
    expect(within(nextSteps).getAllByRole('link')).toHaveLength(3)
    expect(
      within(nextSteps).getByRole('link', {
        name: 'Send your first API request',
      })
    ).toHaveAttribute('href', '/docs?model=example-model#api-setup')
    expect(
      within(nextSteps).getByRole('link', { name: 'Troubleshooting' })
    ).toHaveAttribute('href', '/docs?model=example-model#troubleshooting')
    const billing = within(nextSteps).getByRole('link', {
      name: 'Billing guide',
    })
    expect(billing).toHaveAttribute('href', '/docs?model=example-model#billing')
    billing.focus()
    await user.keyboard('{Enter}')
    expect(
      await screen.findByRole('region', { name: 'Billing guide' })
    ).toBeVisible()
    expect(history.location.search).toBe('?model=example-model')
    expect(history.location.hash).toBe('#billing')
  })

  it('replaces the article and selected directory item when a topic is clicked', async () => {
    const user = userEvent.setup()
    const { history } = await renderDocumentation()
    const topics = screen.getByRole('navigation', {
      name: 'Documentation topics',
    })
    const selections = [
      ['API setup', 'api-setup'],
      ['Client setup', 'clients'],
      ['Billing guide', 'billing'],
      ['Troubleshooting', 'troubleshooting'],
      ['Quickstart', 'quickstart'],
    ]
    for (const [name, id] of selections) {
      await user.click(within(topics).getByRole('link', { name }))
      expect(await screen.findByRole('region', { name })).toHaveAttribute(
        'id',
        id
      )
      expect(screen.getAllByRole('region')).toHaveLength(1)
      expect(
        within(topics).getByRole('link', { name, current: 'page' })
      ).toBeVisible()
      expect(
        within(topics).getAllByRole('link', { current: 'page' })
      ).toHaveLength(1)
      expect(history.location.hash).toBe(`#${id}`)
    }
  })

  it('opens a linked topic and restores keyboard selections with back and forward navigation', async () => {
    const user = userEvent.setup()
    const { history } = await renderDocumentation({}, '/docs#clients')
    expect(screen.getAllByRole('region')).toHaveLength(1)
    expect(screen.getByRole('region', { name: 'Client setup' })).toBeVisible()
    const topics = screen.getByRole('navigation', {
      name: 'Documentation topics',
    })
    const billing = within(topics).getByRole('link', { name: 'Billing guide' })
    billing.focus()
    await user.keyboard('{Enter}')
    expect(
      await screen.findByRole('region', { name: 'Billing guide' })
    ).toBeVisible()
    expect(history.location.hash).toBe('#billing')

    await act(async () => {
      history.back()
    })
    expect(
      await screen.findByRole('region', { name: 'Client setup' })
    ).toBeVisible()
    expect(
      within(topics).getByRole('link', {
        name: 'Client setup',
        current: 'page',
      })
    ).toBeVisible()
    await act(async () => {
      history.forward()
    })
    expect(
      await screen.findByRole('region', { name: 'Billing guide' })
    ).toBeVisible()
    expect(
      within(topics).getByRole('link', {
        name: 'Billing guide',
        current: 'page',
      })
    ).toBeVisible()
    expect(screen.getAllByRole('region')).toHaveLength(1)
  })

  it('shows the first search match and restores the selected topic when the search is cleared', async () => {
    const user = userEvent.setup()
    const { history } = await renderDocumentation({}, '/docs#clients')
    await user.type(screen.getByRole('searchbox'), '  BILLING GUIDE  ')

    const topics = screen.getByRole('navigation', {
      name: 'Documentation topics',
    })
    expect(within(topics).getAllByRole('link')).toHaveLength(1)
    expect(
      within(topics).getByRole('link', { name: 'Billing guide' })
    ).toHaveAttribute('href', '/docs#billing')
    expect(screen.getByRole('region', { name: 'Billing guide' })).toBeVisible()
    expect(screen.getAllByRole('region')).toHaveLength(1)
    expect(history.location.hash).toBe('#clients')

    await user.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(screen.getByRole('searchbox')).toHaveValue('')
    expect(within(topics).getAllByRole('link')).toHaveLength(5)
    expect(screen.getByRole('region', { name: 'Client setup' })).toBeVisible()

    await user.type(screen.getByRole('searchbox'), 'API')
    expect(screen.getByRole('region', { name: 'Quickstart' })).toBeVisible()
    expect(screen.getAllByRole('region')).toHaveLength(1)
    await user.click(within(topics).getByRole('link', { name: 'API setup' }))
    expect(
      await screen.findByRole('region', { name: 'API setup' })
    ).toBeVisible()
    expect(history.location.hash).toBe('#api-setup')
    await user.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(screen.getByRole('region', { name: 'API setup' })).toBeVisible()
    expect(screen.getAllByRole('region')).toHaveLength(1)
  })

  it('shows an empty search result without dead topic links and recovers after editing the search', async () => {
    const user = userEvent.setup()
    await renderDocumentation()
    const search = screen.getByRole('searchbox')
    await user.type(search, 'unmatched-topic-xyz')
    expect(screen.getByText('No matching topics')).toBeVisible()
    expect(
      screen.queryByRole('region', { name: 'API setup' })
    ).not.toBeInTheDocument()
    const topics = screen.getByRole('navigation', {
      name: 'Documentation topics',
    })
    expect(within(topics).queryAllByRole('link')).toHaveLength(0)
    expect(screen.queryAllByRole('region')).toHaveLength(0)

    await user.clear(search)
    await user.type(search, '504')
    expect(screen.queryByText('No matching topics')).not.toBeInTheDocument()
    expect(
      screen.getByRole('region', { name: 'Troubleshooting' })
    ).toBeVisible()
    expect(within(topics).getAllByRole('link')).toHaveLength(1)
    await user.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(screen.getByRole('region', { name: 'Quickstart' })).toBeVisible()
    expect(screen.getAllByRole('region')).toHaveLength(1)
  })

  it('preserves the selected topic when changing languages and searches its translated title', async () => {
    const user = userEvent.setup()
    const { language, history } = await renderDocumentation({}, '/docs#billing')
    await act(async () => {
      await language.changeLanguage('zhCN')
    })

    expect(
      screen.getByRole('heading', { level: 2, name: '计费说明' })
    ).toBeVisible()
    await user.type(screen.getByRole('searchbox'), '计费说明')
    expect(screen.getByRole('region', { name: '计费说明' })).toBeVisible()
    expect(
      screen.queryByRole('region', { name: '快速接入' })
    ).not.toBeInTheDocument()

    await user.clear(screen.getByRole('searchbox'))
    await act(async () => {
      await language.changeLanguage('en')
    })
    expect(
      screen.getByRole('heading', { level: 2, name: 'Billing guide' })
    ).toBeVisible()
    expect(history.location.hash).toBe('#billing')
    expect(screen.getAllByRole('region')).toHaveLength(1)
  })

  it('copies the configured base URL and shows only placeholder credentials in the request example', async () => {
    const user = userEvent.setup()
    await renderDocumentation(
      { server_address: 'https://gateway.example/relay/v1/?view=docs#example' },
      '/docs#api-setup'
    )
    const setup = screen.getByRole('region', { name: 'API setup' })
    expect(
      within(setup).getByText('https://gateway.example/relay/v1', {
        exact: true,
      })
    ).toBeVisible()
    await user.click(
      within(setup).getByRole('button', { name: 'Copy API base URL' })
    )
    expect(
      await within(setup).findByRole('button', { name: 'Copied' })
    ).toBeVisible()
    expect(await navigator.clipboard.readText()).toBe(
      'https://gateway.example/relay/v1'
    )
    const snippet =
      within(setup).getByLabelText('API request example').textContent ?? ''
    expect(snippet).toContain(
      'https://gateway.example/relay/v1/chat/completions'
    )
    expect(snippet).toContain('Bearer YOUR_API_KEY')
    expect(snippet).toContain('YOUR_MODEL')
    expect(snippet).not.toContain('view=docs')
    expect(
      screen.queryByRole('button', { name: /send|run request/i })
    ).not.toBeInTheDocument()
  })

  it('opens original documentation separately and preserves the configured API reference', async () => {
    const { language } = await renderDocumentation({
      docs_link: 'https://reference.example/gateway',
    })
    const original = screen.getByRole('link', {
      name: 'Original documentation',
    })
    expect(original).toHaveAttribute('href', 'https://docs.newapi.pro/en')
    expect(original).toHaveAttribute('target', '_blank')
    expect(original).toHaveAttribute('rel', 'noopener noreferrer')
    for (const reference of screen.getAllByRole('link', {
      name: 'Full API reference',
    })) {
      expect(reference).toHaveAttribute(
        'href',
        'https://reference.example/gateway'
      )
      expect(reference).toHaveAttribute('target', '_blank')
      expect(reference).toHaveAttribute('rel', 'noopener noreferrer')
    }
    await act(async () => {
      await language.changeLanguage('zhCN')
    })
    expect(screen.getByRole('link', { name: '原版文档' })).toHaveAttribute(
      'href',
      'https://docs.newapi.pro/zh'
    )
  })

  it('uses the official reference for unsafe or self-referencing documentation URLs', async () => {
    await renderDocumentation({ docs_link: 'https://reference.example/valid' })
    const invalidReferences = [
      'javascript:alert(1)',
      'https://demo:placeholder@reference.example/docs',
      new URL('/docs', window.location.origin).href,
    ]
    for (const docs_link of invalidReferences) {
      await act(async () => {
        queryClient.setQueryData<StatusData>(statusQueryOptions.queryKey, {
          docs_link: 'https://reference.example/valid',
        })
      })
      await waitFor(() => {
        for (const reference of screen.getAllByRole('link', {
          name: 'Full API reference',
        })) {
          expect(reference).toHaveAttribute(
            'href',
            'https://reference.example/valid'
          )
        }
      })
      await act(async () => {
        queryClient.setQueryData<StatusData>(statusQueryOptions.queryKey, {
          docs_link,
        })
      })
      await waitFor(() => {
        for (const reference of screen.getAllByRole('link', {
          name: 'Full API reference',
        })) {
          expect(reference).toHaveAttribute('href', 'https://docs.newapi.pro')
        }
      })
    }
  })
})

describe('Model-specific setup guide', () => {
  function seedModel(name: string, endpointType = 'openai') {
    queryClient.setQueryData(['pricing'], {
      success: true,
      data: [
        {
          id: 1,
          model_name: name,
          quota_type: 0,
          model_ratio: 1,
          completion_ratio: 1,
          enable_groups: ['default'],
          supported_endpoint_types: [endpointType],
        },
      ],
      vendors: [],
      group_ratio: {},
      usable_group: {},
      auto_groups: [],
      supported_endpoint: {
        openai: { path: '/v1/chat/completions', method: 'POST' },
        'image-generation': { path: '/v1/images/generations', method: 'POST' },
        video: { path: '/v1/videos', method: 'POST' },
      },
    })
  }

  it('keeps the selected model across directory navigation and fills a matching request', async () => {
    const user = userEvent.setup()
    const model = 'provider/chat-model-v1'
    seedModel(model)
    const { history } = await renderDocumentation(
      { server_address: 'https://gateway.example/v1/?tracking=ignore#example' },
      `/docs?model=${encodeURIComponent(model)}#api-setup`
    )
    expect(await screen.findByText(model, { exact: true })).toBeVisible()
    const sample = await screen.findByLabelText('Model request example')
    expect(sample.textContent).toContain(
      'https://gateway.example/v1/chat/completions'
    )
    expect(sample.textContent).toContain(`"model": "${model}"`)
    expect(sample.textContent).toContain('$NEW_API_KEY')
    expect(
      screen.queryByText(
        'This model has no playground preview. Follow the integration instructions below.'
      )
    ).not.toBeInTheDocument()
    expect(sample.textContent).not.toContain('tracking=ignore')
    expect(sample.textContent).not.toContain('/v1/v1/')
    const target =
      screen
        .getByRole('link', { name: 'Try in playground' })
        .getAttribute('href') ?? ''
    expect(
      new URL(target, 'https://site.example').searchParams.get('model')
    ).toBe(model)
    await user.click(screen.getByRole('button', { name: 'Copy model name' }))
    expect(await navigator.clipboard.readText()).toBe(model)
    const directory = screen.getByRole('navigation', {
      name: 'Documentation topics',
    })
    await user.click(
      within(directory).getByRole('link', { name: 'Billing guide' })
    )
    expect(
      new URL(history.location.href, 'https://site.example').searchParams.get(
        'model'
      )
    ).toBe(model)
    await user.click(within(directory).getByRole('link', { name: 'API setup' }))
    expect(await screen.findByText(model, { exact: true })).toBeVisible()
  })

  it('copies the configured API address separately from the selected model and request path', async () => {
    const user = userEvent.setup()
    const model = `provider/${'long-model-name-'.repeat(8)}`
    seedModel(model)
    await renderDocumentation(
      {
        server_address:
          'https://gateway.example/platform/v1/?tracking=ignore#example',
      },
      `/docs?model=${encodeURIComponent(model)}#api-setup`
    )
    const details = await screen.findByRole('region', {
      name: 'Connection details',
    })
    expect(within(details).getByText(model, { exact: true })).toBeVisible()
    expect(
      within(details).getByText('https://gateway.example/platform/v1')
    ).toBeVisible()
    const copyAddress = within(details).getByRole('button', {
      name: 'Copy API base URL',
    })
    copyAddress.focus()
    await user.keyboard('{Enter}')
    expect(await navigator.clipboard.readText()).toBe(
      'https://gateway.example/platform/v1'
    )
    expect(
      within(details).getByRole('button', { name: 'Copied' })
    ).toBeVisible()
    expect(
      within(details).getByRole('link', { name: 'Change model' })
    ).toHaveAttribute('href', '/pricing')
  })

  it('offers preparation and troubleshooting links while preserving the selected model', async () => {
    const user = userEvent.setup()
    const model = 'provider/setup-model'
    seedModel(model)
    const { history } = await renderDocumentation(
      {},
      `/docs?model=${encodeURIComponent(model)}#api-setup`
    )
    const preparation = await screen.findByRole('region', {
      name: 'Before you start',
    })
    expect(
      within(preparation).getByRole('link', { name: 'Manage API keys' })
    ).toHaveAttribute('href', '/keys')
    expect(
      within(preparation).getByRole('link', { name: 'Open wallet' })
    ).toHaveAttribute('href', '/wallet')
    const nextSteps = screen.getByRole('navigation', { name: 'Next steps' })
    const troubleshoot = within(nextSteps).getByRole('link', {
      name: 'Troubleshooting',
    })
    troubleshoot.focus()
    await user.keyboard('{Enter}')
    expect(
      await screen.findByRole('region', { name: 'Troubleshooting' })
    ).toBeVisible()
    expect(
      new URL(history.location.href, 'https://site.example').searchParams.get(
        'model'
      )
    ).toBe(model)
  })

  it('uses image generation examples for an image model and does not offer chat testing', async () => {
    seedModel('image-model', 'image-generation')
    await renderDocumentation({}, '/docs?model=image-model#api-setup')
    const sample = await screen.findByLabelText('Model request example')
    expect(sample.textContent).toContain('/v1/images/generations')
    expect(sample.textContent).not.toContain('/chat/completions')
    expect(
      screen.getByText(
        'This model has no playground preview. Follow the integration instructions below.'
      )
    ).toBeVisible()
    expect(
      screen.queryByRole('link', { name: 'Try in playground' })
    ).not.toBeInTheDocument()
  })

  it('shows a missing model state instead of fabricating a request for a stale model link', async () => {
    seedModel('available-model')
    await renderDocumentation({}, '/docs?model=removed-model#api-setup')
    expect(await screen.findByText('Model not found')).toBeVisible()
    expect(
      screen.queryByLabelText('Model request example')
    ).not.toBeInTheDocument()
  })

  it('offers model details instead of a chat request when there is no supported example template', async () => {
    seedModel('video-model', 'video')
    await renderDocumentation({}, '/docs?model=video-model#api-setup')
    expect(
      await screen.findByText(
        'Code examples are not available for this model yet. Check its API details before sending a request.'
      )
    ).toBeVisible()
    expect(
      screen.queryByLabelText('Model request example')
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'View model details' })
    ).toHaveAttribute('href', '/pricing/video-model')
  })
})
