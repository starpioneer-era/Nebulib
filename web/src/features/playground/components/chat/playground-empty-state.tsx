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
import {
  CodeSquareIcon,
  Languages,
  MessageSquarePlusIcon,
  NotepadTextIcon,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'

type PlaygroundEmptyStateProps = {
  onSelectPrompt: (prompt: string) => void
}

export function PlaygroundEmptyState(props: PlaygroundEmptyStateProps) {
  const { t } = useTranslation()
  const examples = [
    {
      icon: NotepadTextIcon,
      label: t('Polish a sentence'),
      prompt:
        t(`Rewrite this product description to sound clearer and more natural:
Our lamp has a small size and is good for a desk.`),
    },
    {
      icon: Languages,
      label: t('Translate an introduction'),
      prompt: t(`Translate this introduction into Spanish for our website:
We design lightweight lamps for small workspaces.`),
    },
    {
      icon: CodeSquareIcon,
      label: t('Explain a function'),
      prompt: t(`Explain the result of this JavaScript expression:
[2, 4, 6].map(n => n / 2)`),
    },
  ]

  return (
    <div className='playground-empty-state'>
      <div className='playground-empty-icon' aria-hidden='true'>
        <MessageSquarePlusIcon size={24} />
      </div>
      <h2>{t('What would you like to try?')}</h2>
      <p>
        {t('Select an example to fill the input, then edit it before sending.')}
      </p>
      <div className='playground-examples'>
        {examples.map((example) => (
          <Button
            key={example.label}
            variant='outline'
            className='playground-example'
            onClick={() => props.onSelectPrompt(example.prompt)}
          >
            <example.icon size={18} aria-hidden='true' />
            <span>{example.label}</span>
          </Button>
        ))}
      </div>
    </div>
  )
}
