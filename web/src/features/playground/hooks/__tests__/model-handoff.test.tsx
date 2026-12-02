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
import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import type { AxiosAdapter } from 'axios'
import { useCallback, useState, type PropsWithChildren } from 'react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { api } from '@/lib/api'

import { API_ENDPOINTS, DEFAULT_CONFIG } from '../../constants'
import type { GroupOption, ModelOption, PlaygroundConfig } from '../../types'
import { usePlaygroundOptions } from '../use-playground-options'

const originalAdapter = api.defaults.adapter
let client: QueryClient
let modelsByGroup: Record<string, string[]>
let modelLoader: (group: string) => Promise<string[]>

beforeEach(() => {
  client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  })
  modelsByGroup = {
    default: ['saved-model', 'catalog-model'],
    other: ['other-model', 'catalog-model'],
  }
  modelLoader = async (group) => modelsByGroup[group] ?? []
  const adapter: AxiosAdapter = async (config) => {
    let data: unknown
    if (config.url === API_ENDPOINTS.USER_MODELS) {
      data = await modelLoader(config.params.group)
    } else if (config.url === API_ENDPOINTS.USER_GROUPS) {
      data = {
        default: { desc: 'Default', ratio: 1 },
        other: { desc: 'Other', ratio: 1 },
      }
    } else {
      throw new Error(`Unexpected request: ${config.url}`)
    }
    return {
      data: { success: true, data },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    }
  }
  api.defaults.adapter = adapter
})

afterEach(async () => {
  cleanup()
  await client.cancelQueries()
  client.clear()
  api.defaults.adapter = originalAdapter
})

function QueryWrapper(props: PropsWithChildren) {
  return (
    <QueryClientProvider client={client}>{props.children}</QueryClientProvider>
  )
}

function useModelHandoff(props: {
  requestedModel?: string
  deferRequestedModel?: boolean
  initialGroup?: string
}) {
  const [config, setConfig] = useState<PlaygroundConfig>({
    ...DEFAULT_CONFIG,
    model: 'saved-model',
    group: props.initialGroup ?? 'default',
  })
  const [models, setModels] = useState<ModelOption[]>([])
  const [groups, setGroups] = useState<GroupOption[]>([])
  const updateConfig = useCallback(
    <K extends keyof PlaygroundConfig>(key: K, value: PlaygroundConfig[K]) => {
      setConfig((current) => ({ ...current, [key]: value }))
    },
    []
  )
  const options = usePlaygroundOptions({
    currentGroup: config.group,
    currentModel: config.model,
    requestedModel: props.requestedModel,
    deferRequestedModel: props.deferRequestedModel,
    setModels,
    setGroups,
    updateConfig,
  })
  return { config, models, groups, updateConfig, ...options }
}

describe('catalog model handoff', () => {
  it('selects the requested model only after its available model list loads', async () => {
    let complete!: (models: string[]) => void
    modelLoader = () =>
      new Promise((resolve) => {
        complete = resolve
      })
    const { result } = renderHook(
      () => useModelHandoff({ requestedModel: 'catalog-model' }),
      { wrapper: QueryWrapper }
    )
    await waitFor(() => expect(result.current.groups).toHaveLength(2))
    expect(result.current.config.model).toBe('saved-model')
    await act(async () => complete(['saved-model', 'catalog-model']))

    await waitFor(() =>
      expect(result.current.config.model).toBe('catalog-model')
    )
    expect(result.current.requestedModelUnavailable).toBe(false)
  })

  it('does not overwrite a later manual model selection when models refresh', async () => {
    const { result } = renderHook(
      () => useModelHandoff({ requestedModel: 'catalog-model' }),
      { wrapper: QueryWrapper }
    )
    await waitFor(() =>
      expect(result.current.config.model).toBe('catalog-model')
    )
    act(() => {
      result.current.dismissRequestedModelNotice()
      result.current.updateConfig('model', 'saved-model')
    })

    await act(async () => {
      await client.invalidateQueries({ queryKey: ['playground-models'] })
    })

    expect(result.current.config.model).toBe('saved-model')
  })

  it('keeps the valid saved selection and reports an unavailable requested model', async () => {
    const { result } = renderHook(
      () => useModelHandoff({ requestedModel: 'missing-model' }),
      { wrapper: QueryWrapper }
    )
    await waitFor(() =>
      expect(result.current.requestedModelUnavailable).toBe(true)
    )
    expect(result.current.config.model).toBe('saved-model')
  })

  it('clears the unavailable notice when the user switches groups without reapplying the URL', async () => {
    modelsByGroup.default = ['saved-model']
    const { result } = renderHook(
      () => useModelHandoff({ requestedModel: 'catalog-model' }),
      { wrapper: QueryWrapper }
    )
    await waitFor(() =>
      expect(result.current.requestedModelUnavailable).toBe(true)
    )
    act(() => {
      result.current.dismissRequestedModelNotice()
      result.current.updateConfig('group', 'other')
    })

    await waitFor(() => expect(result.current.config.model).toBe('other-model'))

    expect(result.current.requestedModelUnavailable).toBe(false)
  })

  it('accepts a new model query on the same page', async () => {
    const { result, rerender } = renderHook(useModelHandoff, {
      initialProps: { requestedModel: 'catalog-model' },
      wrapper: QueryWrapper,
    })
    await waitFor(() =>
      expect(result.current.config.model).toBe('catalog-model')
    )

    rerender({ requestedModel: 'saved-model' })

    await waitFor(() => expect(result.current.config.model).toBe('saved-model'))
  })

  it('keeps the existing selection when no model query is supplied', async () => {
    const { result } = renderHook(() => useModelHandoff({}), {
      wrapper: QueryWrapper,
    })
    await waitFor(() => expect(result.current.models).toHaveLength(2))
    expect(result.current.config.model).toBe('saved-model')
    expect(result.current.requestedModelUnavailable).toBe(false)
  })

  it('does not label a model unavailable when the list request fails, and accepts it after retry', async () => {
    modelLoader = async () => {
      throw new Error('Model list could not be loaded')
    }
    const { result } = renderHook(
      () => useModelHandoff({ requestedModel: 'catalog-model' }),
      { wrapper: QueryWrapper }
    )
    await waitFor(() =>
      expect(
        client.getQueryState(['playground-models', 'default'])?.status
      ).toBe('error')
    )
    expect(result.current.requestedModelUnavailable).toBe(false)
    expect(result.current.config.model).toBe('saved-model')
    modelLoader = async (group) => modelsByGroup[group]

    await act(async () => {
      await client.invalidateQueries({ queryKey: ['playground-models'] })
    })

    await waitFor(() =>
      expect(result.current.config.model).toBe('catalog-model')
    )
  })

  it('waits for the saved group to be replaced by an available group', async () => {
    modelsByGroup.retired = []
    const { result } = renderHook(
      () =>
        useModelHandoff({
          requestedModel: 'catalog-model',
          initialGroup: 'retired',
        }),
      { wrapper: QueryWrapper }
    )

    await waitFor(() =>
      expect(result.current.config.model).toBe('catalog-model')
    )

    expect(result.current.config.group).toBe('default')
    expect(result.current.requestedModelUnavailable).toBe(false)
  })

  it('waits for active generation to finish before accepting a new requested model', async () => {
    const { result, rerender } = renderHook(useModelHandoff, {
      initialProps: {
        requestedModel: 'catalog-model',
        deferRequestedModel: true,
      },
      wrapper: QueryWrapper,
    })
    await waitFor(() => expect(result.current.models).toHaveLength(2))
    expect(result.current.config.model).toBe('saved-model')

    rerender({ requestedModel: 'catalog-model', deferRequestedModel: false })

    await waitFor(() =>
      expect(result.current.config.model).toBe('catalog-model')
    )
  })
})
