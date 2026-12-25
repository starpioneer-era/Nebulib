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
import { RefreshCw, SlidersHorizontal, X } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { ModelGroupSelector } from '@/components/model-group-selector'
import { Button } from '@/components/ui/button'
import {
  usePromptTemplates,
  type TemplateId,
} from '@/features/examples/prompt-templates'
import {
  useStoryDrafts,
  type StoryExampleId,
} from '@/features/examples/story-drafts'
import { useMediaQuery } from '@/hooks/use-media-query'
import { formatNumber } from '@/lib/format'

import { PlaygroundChat } from './components/chat/playground-chat'

import '@/styles/playground-trial.css'

import { PlaygroundInput } from './components/input/playground-input'
import {
  PlaygroundParameterContent,
  PlaygroundParameterPanel,
} from './components/input/playground-parameter-panel'
import {
  useChatHandler,
  usePlaygroundConversation,
  usePlaygroundOptions,
  usePlaygroundState,
} from './hooks'

export function Playground(
  props: {
    requestedModel?: string
    requestedStory?: StoryExampleId
    requestedTemplate?: TemplateId
  } = {}
) {
  const { t } = useTranslation()
  const storyDrafts = useStoryDrafts()
  const templates = usePromptTemplates()
  const [editedDraft, setDraft] = useState<string>()
  const storyDraft = props.requestedStory
    ? storyDrafts[props.requestedStory]
    : ''
  const draft =
    editedDraft ??
    (props.requestedTemplate
      ? templates[props.requestedTemplate].prompt
      : storyDraft)
  const [parametersOpen, setParametersOpen] = useState(true)
  const isWideScreen = useMediaQuery('(min-width: 1200px)')
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const parametersTriggerRef = useRef<HTMLButtonElement>(null)
  const parametersId = useId()

  const {
    config,
    parameterEnabled,
    messages,
    isLoadingMessages,
    models,
    groups,
    updateMessages,
    setModels,
    setGroups,
    updateConfig,
    updateParameterEnabled,
    clearMessages,
  } = usePlaygroundState()

  const { sendChat, stopGeneration, isGenerating } = useChatHandler({
    config,
    parameterEnabled,
    onMessageUpdate: updateMessages,
  })

  const {
    editingMessageKey,
    handleSendMessage,
    handleRegenerateMessage,
    handleEditMessage,
    handleEditOpenChange,
    applyEdit,
    handleDeleteMessage,
  } = usePlaygroundConversation({
    messages,
    updateMessages,
    sendChat,
  })

  const handleClearMessages = () => {
    handleEditOpenChange(false)
    clearMessages()
  }

  const {
    isLoadingModels,
    refreshOptions,
    refreshing,
    requestedModelUnavailable,
    dismissRequestedModelNotice,
  } = usePlaygroundOptions({
    currentGroup: config.group,
    currentModel: config.model,
    requestedModel: props.requestedModel,
    deferRequestedModel: isGenerating,
    setGroups,
    setModels,
    updateConfig,
  })

  const draftOnly = !models.length || !groups.length
  const parameterProps = {
    config,
    disabled: isGenerating,
    onConfigChange: updateConfig,
    onParameterEnabledChange: updateParameterEnabled,
    parameterEnabled,
  }
  const enabledParameterCount =
    Object.values(parameterEnabled).filter(Boolean).length

  return (
    <div className='playground-ui-trial relative flex size-full min-h-0 flex-col overflow-hidden'>
      <header className='playground-header'>
        <div className='playground-heading'>
          <h1>{t('Playground')}</h1>
          <p>{t('Choose a model, enter a prompt, and review the response.')}</p>
        </div>
        <div className='playground-header-controls'>
          {config.model && (
            <span className='playground-model-label'>{t('Model')}</span>
          )}
          <ModelGroupSelector
            className='playground-model-selector'
            selectedModel={config.model}
            selectedGroup={config.group}
            models={models}
            groups={groups}
            onModelChange={(value) => {
              dismissRequestedModelNotice()
              updateConfig('model', value)
            }}
            onGroupChange={(value) => {
              dismissRequestedModelNotice()
              updateConfig('group', value)
            }}
            disabled={isGenerating || isLoadingModels || groups.length === 0}
          />
          {isWideScreen ? (
            <Button
              ref={parametersTriggerRef}
              variant='outline'
              aria-expanded={parametersOpen}
              aria-controls={parametersId}
              onClick={() => setParametersOpen((open) => !open)}
            >
              <SlidersHorizontal size={15} aria-hidden='true' />
              {t('Parameters')}
              <span className='playground-parameter-count'>
                {formatNumber(enabledParameterCount)}
              </span>
            </Button>
          ) : (
            <PlaygroundParameterPanel {...parameterProps} />
          )}
        </div>
        {requestedModelUnavailable && (
          <p className='playground-model-notice break-words' role='status'>
            {t(
              'The model {{model}} is not available in this group. Choose another model or group.',
              { model: props.requestedModel }
            )}
          </p>
        )}
        {!isLoadingModels && draftOnly && (
          <div className='playground-model-notice flex items-center gap-2'>
            <span role='status'>{t('No models available')}</span>
            <Button
              type='button'
              size='sm'
              variant='ghost'
              disabled={refreshing || isGenerating}
              onClick={refreshOptions}
            >
              <RefreshCw
                aria-hidden='true'
                className={refreshing ? 'motion-safe:animate-spin' : undefined}
              />
              {t('Refresh')}
            </Button>
          </div>
        )}
      </header>

      <div className='playground-workspace'>
        <div className='playground-chat-column'>
          <div className='playground-conversation flex min-h-0 flex-1 flex-col overflow-hidden'>
            <PlaygroundChat
              draftOnly={draftOnly}
              draft={draft}
              messages={messages}
              isLoadingMessages={isLoadingMessages}
              onRegenerateMessage={handleRegenerateMessage}
              onEditMessage={handleEditMessage}
              onDeleteMessage={handleDeleteMessage}
              onSelectPrompt={(prompt) => {
                setDraft(prompt)
                textareaRef.current?.focus()
              }}
              isGenerating={isGenerating}
              editingKey={editingMessageKey}
              onCancelEdit={handleEditOpenChange}
              onSaveEdit={(newContent) => applyEdit(newContent, false)}
              onSaveEditAndSubmit={(newContent) => applyEdit(newContent, true)}
            />
          </div>

          <div className='playground-composer-container'>
            <PlaygroundInput
              draft={draft}
              onDraftChange={setDraft}
              textareaRef={textareaRef}
              disabled={isGenerating}
              groups={groups}
              groupValue={config.group}
              isGenerating={isGenerating}
              isModelLoading={isLoadingModels}
              modelValue={config.model}
              models={models}
              onClearMessages={handleClearMessages}
              onStop={stopGeneration}
              onSubmit={handleSendMessage}
              hasMessages={messages.length > 0}
            />
          </div>
        </div>

        {isWideScreen && parametersOpen && (
          <aside
            id={parametersId}
            className='playground-parameter-sidebar'
            aria-label={t('Parameter settings')}
          >
            <div className='playground-parameter-heading'>
              <div>
                <h2>{t('Parameter settings')}</h2>
                <p>{t('Only enabled parameters are sent with the request.')}</p>
              </div>
              <Button
                variant='ghost'
                size='icon-sm'
                aria-label={t('Close')}
                onClick={() => {
                  setParametersOpen(false)
                  parametersTriggerRef.current?.focus()
                }}
              >
                <X size={16} aria-hidden='true' />
              </Button>
            </div>
            <PlaygroundParameterContent {...parameterProps} />
          </aside>
        )}
      </div>
    </div>
  )
}
