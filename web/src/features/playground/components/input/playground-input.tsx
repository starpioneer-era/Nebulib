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
import type { Ref } from 'react'
import { useTranslation } from 'react-i18next'

import {
  PromptInput,
  PromptInputFooter,
  PromptInputTextarea,
  type PromptInputMessage,
} from '@/components/ai-elements/prompt-input'

import { getInputControlState, getSubmittableInputText } from '../../lib'
import type { ModelOption, GroupOption } from '../../types'
import { PlaygroundInputControls } from './playground-input-controls'
import { PlaygroundInputTools } from './playground-input-tools'

interface PlaygroundInputProps {
  draft: string
  onDraftChange: (text: string) => void
  textareaRef?: Ref<HTMLTextAreaElement>
  onSubmit: (text: string) => void
  onStop?: () => void
  disabled?: boolean
  isGenerating?: boolean
  models: ModelOption[]
  modelValue: string
  isModelLoading?: boolean
  groups: GroupOption[]
  groupValue: string
  hasMessages?: boolean
  onClearMessages?: () => void
}

export function PlaygroundInput(props: PlaygroundInputProps) {
  const { t } = useTranslation()
  const selectionReady =
    props.models.some((model) => model.value === props.modelValue) &&
    props.groups.some((group) => group.value === props.groupValue)
  const { canSubmit, shouldShowStop } = getInputControlState({
    disabled:
      props.disabled ||
      props.isGenerating ||
      props.isModelLoading ||
      !selectionReady,
    groups: props.groups,
    hasStopHandler: Boolean(props.onStop),
    isGenerating: props.isGenerating,
    isModelLoading: props.isModelLoading,
    models: props.models,
    text: props.draft,
  })

  const handleSubmit = (message: PromptInputMessage) => {
    const text = getSubmittableInputText(message, !canSubmit)
    if (!text) return
    props.onSubmit(text)
    props.onDraftChange('')
  }

  return (
    <PromptInput
      className='playground-composer'
      groupClassName='playground-composer-surface'
      maxFiles={0}
      onSubmit={handleSubmit}
      onSubmitCapture={(event) => {
        // Enter must respect the same readiness check before the shared form resets.
        if (!canSubmit) {
          event.preventDefault()
          event.stopPropagation()
        }
      }}
    >
      <PromptInputTextarea
        ref={props.textareaRef}
        aria-label={t('Prompt')}
        autoComplete='off'
        autoCorrect='off'
        autoCapitalize='off'
        spellCheck={false}
        className='playground-textarea'
        disabled={props.disabled}
        onChange={(event) => props.onDraftChange(event.target.value)}
        placeholder={t('Ask anything')}
        value={props.draft}
      />
      {props.draft.trim() && !props.hasMessages && selectionReady && (
        <p className='text-muted-foreground px-4 pb-1 text-xs'>
          {t('Sending uses the selected model and may use account credit.')}
        </p>
      )}
      <PromptInputFooter className='playground-composer-footer'>
        <PlaygroundInputControls
          canSubmit={canSubmit}
          shouldShowStop={shouldShowStop}
          onStop={props.onStop}
          tools={
            <PlaygroundInputTools
              disabled={props.disabled}
              hasMessages={props.hasMessages}
              onClearMessages={props.onClearMessages}
            />
          }
        />
      </PromptInputFooter>
    </PromptInput>
  )
}
