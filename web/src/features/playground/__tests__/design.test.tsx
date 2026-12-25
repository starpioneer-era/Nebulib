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
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  CanceledError,
  type AxiosAdapter,
  type InternalAxiosRequestConfig,
} from 'axios'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { ThemeProvider } from '@/context/theme-provider'
import type { StoryExampleId } from '@/features/examples/story-drafts'
import { api } from '@/lib/api'
import { useAuthStore } from '@/stores/auth-store'

import { API_ENDPOINTS } from '../constants'
import { Playground } from '../index'
import { saveConfig, saveMessages } from '../lib/storage/storage'

const originalAdapter = api.defaults.adapter
let queryClient: QueryClient
let availableModels: string[]
let availableGroups: Record<string, { desc: string; ratio: number }>
let chatRequests: InternalAxiosRequestConfig[]

beforeEach(() => {
  localStorage.clear()
  useAuthStore.setState(useAuthStore.getInitialState(), true)
  useAuthStore
    .getState()
    .auth.setUser({ id: 1, username: 'playground-test', role: 1 })
  saveConfig({ model: 'test-model', group: 'default', stream: false })
  availableModels = ['test-model']
  availableGroups = { default: { desc: 'Test group', ratio: 1 } }
  chatRequests = []
  queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  })
  const adapter: AxiosAdapter = async (config) => {
    if (config.url === API_ENDPOINTS.CHAT_COMPLETIONS) {
      chatRequests.push(config)
      return new Promise((_resolve, reject) => {
        const cancel = () => reject(new CanceledError('Test request cancelled'))
        if (config.signal?.aborted) cancel()
        else config.signal?.addEventListener?.('abort', cancel, { once: true })
      })
    }
    let data: unknown
    if (config.url === API_ENDPOINTS.USER_MODELS) data = availableModels
    else if (config.url === API_ENDPOINTS.USER_GROUPS) data = availableGroups
    else throw new Error(`Unexpected test request: ${config.url}`)
    return {
      data: { success: true, data },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    }
  }
  api.defaults.adapter = adapter
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})

afterEach(async () => {
  cleanup()
  await queryClient.cancelQueries()
  queryClient.clear()
  api.defaults.adapter = originalAdapter
  useAuthStore.setState(useAuthStore.getInitialState(), true)
  localStorage.clear()
  document.documentElement.classList.remove('light', 'dark')
})

async function renderPlayground(
  requestedModel?: string,
  requestedTemplate?: 'launch'
) {
  render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme='dark'>
        <Playground
          requestedModel={requestedModel}
          requestedTemplate={requestedTemplate}
        />
      </ThemeProvider>
    </QueryClientProvider>
  )
  await screen.findByRole('button', { name: 'Polish a sentence' })
  await waitFor(() => expect(queryClient.isFetching()).toBe(0))
  return screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Prompt' })
}

describe('Playground composition', () => {
  it('opens a template as an editable draft without sending it', async () => {
    const prompt = await renderPlayground(undefined, 'launch')
    expect(prompt.value).toContain('[product]')
    const user = userEvent.setup()
    await user.clear(prompt)
    await user.type(prompt, 'My product')
    expect(prompt).toHaveValue('My product')
    expect(chatRequests).toHaveLength(0)
  })

  it('returns focus to the parameter trigger after the wide sidebar is closed with the keyboard', async () => {
    const matchMedia = window.matchMedia
    vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
      ...matchMedia(query),
      matches: query === '(min-width: 1200px)' || matchMedia(query).matches,
    }))
    const user = userEvent.setup()
    await renderPlayground()
    const sidebar = screen.getByRole('complementary', {
      name: 'Parameter settings',
    })
    const trigger = screen.getByRole('button', { name: /^Parameters/ })
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    within(sidebar).getByRole('button', { name: 'Close' }).focus()

    await user.keyboard('{Enter}')

    expect(
      screen.queryByRole('complementary', { name: 'Parameter settings' })
    ).not.toBeInTheDocument()
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(
      screen.getByRole('complementary', { name: 'Parameter settings' })
    ).toBeVisible()
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
  })

  it('fills an editable draft from a starter prompt without sending a chat request', async () => {
    const user = userEvent.setup()
    const prompt = await renderPlayground()

    await user.click(screen.getByRole('button', { name: 'Polish a sentence' }))

    expect(prompt.value).toMatch(/rewrite/i)
    expect(prompt.value).toContain('\n')
    expect(prompt).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Send' })).toBeEnabled()
    expect(chatRequests).toHaveLength(0)
    expect(
      screen.getByRole('button', { name: 'Explain a function' })
    ).toBeVisible()
  })

  it('previews the translation task and moves keyboard focus into the draft', async () => {
    const user = userEvent.setup()
    const prompt = await renderPlayground()
    const button = screen.getByRole('button', {
      name: 'Translate an introduction',
    })
    expect(button).toHaveTextContent('We design lightweight lamps')
    button.focus()
    await user.keyboard('{Enter}')
    expect(prompt).toHaveFocus()
    expect(prompt.value).toContain('Translate this introduction into Spanish')
    expect(chatRequests).toHaveLength(0)
  })

  it('sends only the edited draft once after Send is clicked', async () => {
    const user = userEvent.setup()
    const prompt = await renderPlayground()
    await user.click(screen.getByRole('button', { name: 'Explain a function' }))
    await user.clear(prompt)
    await user.type(prompt, 'Explain this small TypeScript function.')
    expect(chatRequests).toHaveLength(0)

    await user.click(screen.getByRole('button', { name: 'Send' }))

    await waitFor(() => expect(chatRequests).toHaveLength(1))
    expect(JSON.parse(chatRequests[0].data as string)).toMatchObject({
      model: 'test-model',
      group: 'default',
      stream: false,
      messages: [
        { role: 'user', content: 'Explain this small TypeScript function.' },
      ],
    })
    expect(prompt).toHaveValue('')
  })

  it.each(['models', 'groups'] as const)(
    'allows drafting but blocks Send and Enter when no %s are available',
    async (missing) => {
      if (missing === 'models') availableModels = []
      else availableGroups = {}
      const user = userEvent.setup()
      const prompt = await renderPlayground()
      expect(
        screen.getByText(
          'You can draft a prompt here. Select an available model to send it.'
        )
      ).toBeVisible()
      expect(screen.queryByText(/then edit it before sending/)).toBeNull()
      await user.type(prompt, 'Keep this request as a draft')
      const send = screen.getByRole('button', { name: 'Send' })
      expect(prompt).toBeEnabled()
      expect(send).toBeDisabled()

      await user.click(send)
      await user.keyboard('{Enter}')

      expect(prompt).toHaveValue('Keep this request as a draft')
      expect(chatRequests).toHaveLength(0)
    }
  )

  it('restores sending after refreshing the catalog without changing or submitting the draft', async () => {
    availableModels = []
    const user = userEvent.setup()
    const prompt = await renderPlayground()
    await user.click(screen.getByRole('button', { name: 'Polish a sentence' }))
    const original = prompt.value
    availableModels = ['test-model']
    await user.click(screen.getByRole('button', { name: 'Refresh' }))
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Send' })).toBeEnabled()
    )
    expect(prompt).toHaveValue(original)
    expect(chatRequests).toHaveLength(0)
  })
  it('keeps Stop available during generation and cancels the pending request', async () => {
    const user = userEvent.setup()
    const prompt = await renderPlayground()
    await user.type(prompt, 'Start a cancellable test request')
    await user.click(screen.getByRole('button', { name: 'Send' }))
    await waitFor(() => expect(chatRequests).toHaveLength(1))
    const stop = await screen.findByRole('button', { name: 'Stop' })
    expect(stop).toBeEnabled()
    expect(prompt).toBeDisabled()
    expect(chatRequests[0].signal?.aborted).toBe(false)

    await user.click(stop)

    expect(chatRequests[0].signal?.aborted).toBe(true)
    expect(await screen.findByRole('button', { name: 'Send' })).toBeDisabled()
    expect(prompt).toBeEnabled()
    await user.type(prompt, 'Try another prompt')
    expect(screen.getByRole('button', { name: 'Send' })).toBeEnabled()
    expect(chatRequests).toHaveLength(1)
  })

  it('does not offer unfinished attachment or web-search actions', async () => {
    await renderPlayground()

    expect(
      screen.queryByRole('button', { name: 'Attach' })
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Search' })
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /web search|search the web/i })
    ).not.toBeInTheDocument()
  })
})

describe('Playground story entry', () => {
  it('previews either story without sending, keeps the conversation and preserves edits and clears', async () => {
    saveMessages([
      {
        key: 'previous-message',
        from: 'user',
        versions: [
          { id: 'previous-version', content: 'Previous conversation' },
        ],
        status: 'complete',
      },
    ])
    const user = userEvent.setup()
    const withStory = (requestedStory: StoryExampleId) => (
      <QueryClientProvider client={queryClient}>
        <ThemeProvider defaultTheme='dark'>
          <Playground requestedStory={requestedStory} />
        </ThemeProvider>
      </QueryClientProvider>
    )

    const { rerender } = render(withStory('return-ticket'))
    const prompt = screen.getByRole<HTMLTextAreaElement>('textbox', {
      name: 'Prompt',
    })
    expect(prompt.value).toMatch(/bookshop/i)
    expect(await screen.findByText('Previous conversation')).toBeVisible()
    rerender(withStory('low-water'))
    expect(prompt.value).toMatch(/lost camera/i)

    await user.clear(prompt)
    await user.type(prompt, 'My own ending')
    rerender(withStory('return-ticket'))
    expect(prompt).toHaveValue('My own ending')
    await user.clear(prompt)
    rerender(withStory('return-ticket'))
    expect(prompt).toHaveValue('')
    expect(screen.getByText('Previous conversation')).toBeVisible()
    expect(chatRequests).toHaveLength(0)
  })
})

describe('Playground catalog entry', () => {
  it('selects the catalog model without sending a request or clearing the existing conversation', async () => {
    availableModels = ['test-model', 'catalog-model']
    saveMessages([
      {
        key: 'existing-user-message',
        from: 'user',
        versions: [
          { id: 'existing-version', content: 'Keep my existing conversation' },
        ],
        status: 'complete',
      },
    ])

    render(
      <QueryClientProvider client={queryClient}>
        <ThemeProvider defaultTheme='dark'>
          <Playground requestedModel='catalog-model' />
        </ThemeProvider>
      </QueryClientProvider>
    )

    await waitFor(() =>
      expect(screen.getByRole('combobox')).toHaveTextContent('catalog-model')
    )
    expect(
      await screen.findByText('Keep my existing conversation')
    ).toBeVisible()
    expect(chatRequests).toHaveLength(0)
  })

  it('explains an unavailable catalog model and dismisses the notice after manual selection', async () => {
    availableModels = ['test-model', 'other-model']
    const user = userEvent.setup()
    await renderPlayground('missing-model')
    expect(screen.getByRole('status')).toHaveTextContent(
      'The model missing-model is not available in this group.'
    )
    expect(screen.getByRole('combobox')).toBeEnabled()

    await user.click(screen.getByRole('combobox'))
    await user.click(await screen.findByRole('option', { name: 'other-model' }))

    expect(screen.getByRole('combobox')).toHaveTextContent('other-model')
    expect(
      screen.queryByText(/The model missing-model is not available/)
    ).not.toBeInTheDocument()
    expect(chatRequests).toHaveLength(0)
  })
})
