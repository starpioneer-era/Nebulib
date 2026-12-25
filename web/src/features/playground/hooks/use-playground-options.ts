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
import { useQuery } from '@tanstack/react-query'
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
import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { handleServerError } from '@/lib/handle-server-error'
import { requireServerSuccess } from '@/lib/server-error-message'

import { getUserGroups, getUserModels } from '../api'
import {
  getGroupFallback,
  getModelFallback,
  getOptionLoadErrorMessage,
  shouldClearModelForGroup,
} from '../lib'
import type { GroupOption, ModelOption, PlaygroundConfig } from '../types'

type UsePlaygroundOptionsParams = {
  currentGroup: string
  currentModel: string
  requestedModel?: string
  deferRequestedModel?: boolean
  setGroups: (groups: GroupOption[]) => void
  setModels: (models: ModelOption[]) => void
  updateConfig: <K extends keyof PlaygroundConfig>(
    key: K,
    value: PlaygroundConfig[K]
  ) => void
}

export function usePlaygroundOptions({
  currentGroup,
  currentModel,
  requestedModel,
  deferRequestedModel = false,
  setGroups,
  setModels,
  updateConfig,
}: UsePlaygroundOptionsParams) {
  const { t } = useTranslation()
  const handledRequest = useRef<string | undefined>(undefined)
  const [unavailableRequest, setUnavailableRequest] = useState<{
    model: string
    group: string
  }>()
  const dismissRequestedModelNotice = useCallback(() => {
    handledRequest.current = requestedModel
    setUnavailableRequest(undefined)
  }, [requestedModel])

  const {
    data: modelsData,
    error: modelsError,
    isError: isModelsError,
    isLoading: isLoadingModels,
    isFetching: isFetchingModels,
    refetch: refetchModels,
  } = useQuery({
    queryKey: ['playground-models', currentGroup],
    queryFn: async () =>
      requireServerSuccess(await getUserModels(currentGroup)),
    enabled: currentGroup !== '',
  })

  const {
    data: groupsData,
    error: groupsError,
    isError: isGroupsError,
    isFetching: isFetchingGroups,
    refetch: refetchGroups,
  } = useQuery({
    queryKey: ['playground-groups'],
    queryFn: async () => requireServerSuccess(await getUserGroups()),
  })

  useEffect(() => {
    if (!isModelsError) return

    handleServerError(
      modelsError,
      getOptionLoadErrorMessage(
        modelsError,
        t('Failed to load playground models')
      )
    )
  }, [isModelsError, modelsError, t])

  useEffect(() => {
    if (!isGroupsError) return

    handleServerError(
      groupsError,
      getOptionLoadErrorMessage(
        groupsError,
        t('Failed to load playground groups')
      )
    )
  }, [isGroupsError, groupsError, t])

  useEffect(() => {
    if (!requestedModel) handledRequest.current = undefined
    if (!modelsData) return

    setModels(modelsData)

    if (requestedModel && handledRequest.current !== requestedModel) {
      // Wait for this group's successful response, including stale-cache refreshes.
      if (
        deferRequestedModel ||
        isFetchingModels ||
        isFetchingGroups ||
        isModelsError ||
        isGroupsError ||
        !groupsData?.some((group) => group.value === currentGroup)
      ) {
        return
      }

      handledRequest.current = requestedModel
      if (modelsData.some((model) => model.value === requestedModel)) {
        setUnavailableRequest(undefined)
        if (currentModel !== requestedModel) {
          updateConfig('model', requestedModel)
        }
        return
      }

      setUnavailableRequest({ model: requestedModel, group: currentGroup })
    }

    const fallback = getModelFallback(modelsData, currentModel)

    if (fallback) {
      updateConfig('model', fallback)
      return
    }

    if (shouldClearModelForGroup(modelsData, currentModel)) {
      updateConfig('model', '')
    }
  }, [
    modelsData,
    groupsData,
    currentGroup,
    currentModel,
    requestedModel,
    deferRequestedModel,
    isFetchingModels,
    isFetchingGroups,
    isModelsError,
    isGroupsError,
    setModels,
    updateConfig,
  ])

  useEffect(() => {
    if (!groupsData) return

    setGroups(groupsData)
    const fallback = getGroupFallback(groupsData, currentGroup)

    if (fallback) {
      updateConfig('group', fallback)
    }
  }, [groupsData, currentGroup, setGroups, updateConfig])

  return {
    isLoadingModels,
    refreshing: isFetchingModels || isFetchingGroups,
    refreshOptions: () => {
      void refetchGroups()
      if (currentGroup) void refetchModels()
    },
    requestedModelUnavailable:
      !!requestedModel &&
      unavailableRequest?.model === requestedModel &&
      unavailableRequest.group === currentGroup,
    dismissRequestedModelNotice,
  }
}
