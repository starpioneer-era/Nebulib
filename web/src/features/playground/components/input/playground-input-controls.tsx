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
import { SendIcon, SquareIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { PromptInputButton } from '@/components/ai-elements/prompt-input'

type PlaygroundInputControlsProps = {
  canSubmit: boolean
  shouldShowStop: boolean
  onStop?: () => void
  tools: ReactNode
}

export function PlaygroundInputControls(props: PlaygroundInputControlsProps) {
  const { t } = useTranslation()
  return (
    <div className='flex w-full items-center justify-between gap-3'>
      {props.tools}
      {props.shouldShowStop ? (
        <PromptInputButton
          className='playground-send border-destructive/25 bg-destructive/10 text-destructive hover:bg-destructive/15'
          onClick={props.onStop}
          variant='secondary'
        >
          <SquareIcon className='fill-current' size={15} />
          <span>{t('Stop')}</span>
        </PromptInputButton>
      ) : (
        <PromptInputButton
          className='playground-send bg-primary text-primary-foreground hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground'
          disabled={!props.canSubmit}
          type='submit'
          variant='default'
        >
          <SendIcon size={15} />
          <span>{t('Send')}</span>
        </PromptInputButton>
      )}
    </div>
  )
}
