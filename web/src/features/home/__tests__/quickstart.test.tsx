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

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { SiteStyleProvider } from '@/context/site-style-provider'
import type { SystemStatus } from '@/features/auth/types'
import { statusQueryOptions } from '@/lib/status-query'

import { HowItWorks } from '../components/sections/how-it-works'
import { getGatewayBaseUrl } from '../lib/gateway-address'

let queryClient: QueryClient

beforeEach(() => {
  localStorage.clear()
  queryClient = new QueryClient({
    defaultOptions: { queries: { enabled: false, retry: false } },
  })
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})

afterEach(() => {
  queryClient.clear()
  localStorage.clear()
})

async function renderQuickstart(
  status: SystemStatus = {},
  style: 'professional' | 'cartoon' | 'console' = 'console'
) {
  queryClient.setQueryData(statusQueryOptions.queryKey, status)
  const router = createRouter({
    routeTree: createRootRoute({ component: HowItWorks }),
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
  await screen.findByRole('tab', { name: 'cURL' })
}

describe('gateway address for Quickstart', () => {
  it('preserves a configured deployment path and removes query and fragment', () => {
    expect(
      getGatewayBaseUrl(
        'https://api.example/relay/?tracking=1#example',
        'https://site.example'
      )
    ).toBe('https://api.example/relay/v1')
  })

  it('does not add a second API version suffix to a configured base URL', () => {
    expect(
      getGatewayBaseUrl(
        'https://api.example/relay/v1///',
        'https://site.example'
      )
    ).toBe('https://api.example/relay/v1')
  })

  it.each([
    ['a non-string setting', null],
    ['an invalid address', 'not-a-url'],
    ['an unsupported protocol', 'javascript:alert(1)'],
    [
      'an address containing user information',
      'https://example-user@api.example',
    ],
  ])('uses the deployment origin for %s', (_reason, configured) => {
    expect(getGatewayBaseUrl(configured, 'http://localhost:3000')).toBe(
      'http://localhost:3000/v1'
    )
  })
})

it('keeps the platform quickstart steps in one column even when tablet styles would split them into three', () => {
  const css = readFileSync('src/styles/platform-home.css', 'utf8')
  const steps = css.match(
    /#get-connected\s*\{[\s\S]*?\.integration-steps\s*\{([^}]*)\}/
  )?.[1]
  expect(steps).toMatch(/grid-template-columns:\s*minmax\(0,\s*1fr\)/)
})

it('lets the page scroll vertically at either end of the quickstart code', () => {
  const css = readFileSync(
    'src/styles/professional-integration-studio.css',
    'utf8'
  )
  const code = css.match(/\.request-examples\s+pre\s*\{([^}]+)\}/)?.[1]
  expect(code).toMatch(/overflow:\s*auto/)
  expect(code).not.toMatch(/overscroll-behavior(?:-y)?:\s*(contain|none)/)
})

describe('Quickstart examples', () => {
  it('shows and copies the current site API base URL when no address is configured', async () => {
    const user = userEvent.setup()
    await renderQuickstart()
    const baseUrl = `${window.location.origin}/v1`
    expect(screen.getByText(baseUrl, { exact: true })).toBeVisible()

    await user.click(screen.getByRole('button', { name: 'Copy API base URL' }))

    expect(await screen.findByRole('button', { name: 'Copied' })).toBeVisible()
    expect(await navigator.clipboard.readText()).toBe(baseUrl)
    const panel = screen.getByRole('tabpanel', { name: 'cURL' })
    expect(within(panel).getByLabelText('Request template')).toHaveTextContent(
      `${baseUrl}/chat/completions`
    )
  })

  it('uses the configured API base URL in both the client setup and request example', async () => {
    await renderQuickstart({
      server_address: 'https://api.example/relay/v1/?tracking=1#example',
    })
    expect(
      screen.getByText('https://api.example/relay/v1', { exact: true })
    ).toBeVisible()
    const panel = screen.getByRole('tabpanel', { name: 'cURL' })
    const snippet = within(panel).getByLabelText('Request template').textContent
    expect(snippet).toContain('https://api.example/relay/v1/chat/completions')
    expect(snippet).not.toContain('/v1/v1')
    expect(snippet).not.toContain('tracking=')
  })

  it.each([
    ['cURL', 'curl '],
    ['Python', 'urllib.request.Request('],
    ['JavaScript', 'await fetch('],
  ])(
    'selects and copies the %s request with placeholder credentials',
    async (language, marker) => {
      const user = userEvent.setup()
      await renderQuickstart({ server_address: 'https://api.example' })
      expect(screen.getByRole('tab', { name: 'cURL' })).toHaveAttribute(
        'aria-selected',
        'true'
      )

      await user.click(screen.getByRole('tab', { name: language }))

      const panel = screen.getByRole('tabpanel', { name: language })
      expect(panel).toBeVisible()
      expect(screen.getAllByRole('tabpanel')).toHaveLength(1)
      expect(screen.getByRole('tab', { name: language })).toHaveAttribute(
        'aria-selected',
        'true'
      )
      const snippet =
        within(panel).getByLabelText('Request template').textContent ?? ''
      expect(snippet).toContain(marker)
      expect(snippet).toContain('https://api.example/v1/chat/completions')
      expect(snippet).toContain('YOUR_MODEL')
      expect(
        Array.from(
          snippet.matchAll(/Bearer ([A-Za-z0-9_-]+)/g),
          (match) => match[1]
        )
      ).toEqual(['YOUR_API_KEY'])
      if (language === 'cURL') {
        expect(snippet).toMatch(/ \\\r?\n\s+-H/)
      }

      await user.click(
        within(panel).getByRole('button', { name: 'Copy to clipboard' })
      )

      expect(
        await within(panel).findByRole('button', { name: 'Copied' })
      ).toBeVisible()
      expect(await navigator.clipboard.readText()).toBe(snippet)
    }
  )

  it('lets keyboard users activate the next example tab', async () => {
    const user = userEvent.setup()
    await renderQuickstart()
    screen.getByRole('tab', { name: 'cURL' }).focus()

    await user.keyboard('{ArrowRight}{Enter}')

    const python = screen.getByRole('tab', { name: 'Python' })
    expect(python).toHaveFocus()
    expect(python).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel', { name: 'Python' })).toBeVisible()
  })

  it.each(['console'] as const)(
    'keeps model, balance, and API key setup actions in order with their existing routes in %s style',
    async (style) => {
      await renderQuickstart({}, style)
      const actions = within(screen.getByRole('list')).getAllByRole('link')
      expect(actions).toHaveLength(3)
      expect(actions[0]).toHaveAccessibleName('Models & pricing')
      expect(actions[0]).toHaveAttribute('href', '/pricing')
      expect(actions[1]).toHaveAccessibleName('Open wallet')
      expect(actions[1]).toHaveAttribute('href', '/wallet')
      expect(actions[2]).toHaveAccessibleName('Manage API keys')
      expect(actions[2]).toHaveAttribute('href', '/keys')
    }
  )
})

describe('professional connection paths', () => {
  it('keeps the five API feature destinations available in both connection paths', async () => {
    const user = userEvent.setup()
    await renderQuickstart({}, 'professional')
    for (const path of ['Connect your application', 'Connect an AI client']) {
      await user.click(screen.getByRole('tab', { name: path }))
      const navigation = screen.getByRole('navigation', {
        name: 'Model API access',
      })
      expect(within(navigation).getAllByRole('link')).toHaveLength(5)
      for (const [name, href] of [
        [/^Choose your model/, '/pricing'],
        [/^Multi-protocol Compatible/, '/docs#api-setup'],
        [
          /^Multi-channel routing/,
          '/docs?doc=guide%2Fconsole%2Fchannel-management',
        ],
        [/^Quickstart/, '/docs#quickstart'],
        [/^Request tracing/, '/usage-logs'],
      ] as const) {
        const link = within(navigation).getByRole('link', { name })
        expect(link).toBeVisible()
        expect(link).toHaveAttribute('href', href)
      }
    }
  })

  it('shows client configuration with a real base URL and placeholders instead of API code', async () => {
    const user = userEvent.setup()
    await renderQuickstart(
      { server_address: 'https://api.example/relay/' },
      'professional'
    )
    expect(
      screen.getByRole('tab', { name: 'Connect your application' })
    ).toHaveAttribute('aria-selected', 'true')

    await user.click(screen.getByRole('tab', { name: 'Connect an AI client' }))

    const panel = screen.getByRole('tabpanel', { name: 'Connect an AI client' })
    expect(
      within(panel).getByText(
        'For clients using the OpenAI-compatible protocol, enter the base URL below, your own API key, and a model from the catalog.'
      )
    ).toBeVisible()
    expect(
      within(panel).getByText('https://api.example/relay/v1', { exact: true })
    ).toBeVisible()
    expect(
      within(panel).getByText('YOUR_API_KEY', { exact: true })
    ).toBeVisible()
    expect(within(panel).getByText('YOUR_MODEL', { exact: true })).toBeVisible()
    expect(
      within(panel).getByText('Use the exact model name shown in the catalog.')
    ).toBeVisible()
    expect(
      within(panel).getByText(
        'Generate a key in the console and keep it private.'
      )
    ).toBeVisible()
    expect(
      within(panel).getByRole('button', { name: 'View client setup' })
    ).toHaveAttribute('href', '/docs#clients')
    expect(screen.queryByRole('tab', { name: 'cURL' })).not.toBeInTheDocument()
    expect(within(panel).queryByRole('textbox')).not.toBeInTheDocument()
    await user.click(
      within(panel).getByRole('button', { name: 'Copy API base URL' })
    )
    expect(
      await within(panel).findByRole('button', { name: 'Copied' })
    ).toBeVisible()
    expect(await navigator.clipboard.readText()).toBe(
      'https://api.example/relay/v1'
    )
  })

  it('keeps language selection independent of keyboard path changes and restores it when returning', async () => {
    const user = userEvent.setup()
    await renderQuickstart({}, 'professional')
    const application = screen.getByRole('tab', {
      name: 'Connect your application',
    })
    const client = screen.getByRole('tab', { name: 'Connect an AI client' })
    screen.getByRole('tab', { name: 'cURL' }).focus()

    await user.keyboard('{ArrowRight}{Enter}')

    expect(screen.getByRole('tab', { name: 'Python' })).toHaveFocus()
    expect(screen.getByRole('tab', { name: 'Python' })).toHaveAttribute(
      'aria-selected',
      'true'
    )
    expect(application).toHaveAttribute('aria-selected', 'true')
    application.focus()
    await user.keyboard('{ArrowRight}{Enter}')
    expect(client).toHaveFocus()
    expect(client).toHaveAttribute('aria-selected', 'true')
    expect(
      screen.queryByRole('tabpanel', { name: 'Python' })
    ).not.toBeInTheDocument()

    await user.keyboard('{ArrowLeft}{Enter}')

    expect(application).toHaveFocus()
    expect(application).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Python' })).toHaveAttribute(
      'aria-selected',
      'true'
    )
    expect(screen.getByRole('tabpanel', { name: 'Python' })).toBeVisible()
  })

  it.each(['cartoon', 'console'] as const)(
    'preserves the combined guide without path tabs in %s style',
    async (style) => {
      await renderQuickstart({}, style)
      expect(
        screen.queryByRole('tab', { name: 'Connect your application' })
      ).not.toBeInTheDocument()
      expect(
        screen.getByRole('heading', { name: 'Connect an AI client' })
      ).toBeVisible()
      expect(
        screen.getByRole('button', { name: 'Copy API base URL' })
      ).toBeVisible()
      expect(screen.getByRole('tabpanel', { name: 'cURL' })).toBeVisible()
    }
  )
})
