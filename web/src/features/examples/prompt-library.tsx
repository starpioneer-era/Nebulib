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

import { Link } from '@tanstack/react-router'
import {
  ArrowRight,
  Check,
  Clapperboard,
  CodeXml,
  NotebookText,
  PenLine,
  Quote,
} from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { Button } from '@/components/ui/button'
import { useIsSidebarModuleVisible } from '@/hooks/use-sidebar-config'

import {
  templateIds,
  type TemplateId,
  usePromptTemplates,
} from './prompt-templates'

const icons = {
  launch: PenLine,
  meeting: NotebookText,
  review: CodeXml,
  video: Clapperboard,
}

export function PromptLibrary() {
  const { t } = useTranslation()
  const [active, setActive] = useState<TemplateId>('launch')
  const templates = usePromptTemplates()
  const selected = templates[active]
  const canTry = useIsSidebarModuleVisible('/playground')
  return (
    <div className='prompt-library'>
      <div
        role='group'
        aria-label={t('Prompt library')}
        className='prompt-choices'
      >
        {templateIds.map((id) => {
          const Icon = icons[id]
          return (
            <Button
              key={id}
              variant='ghost'
              aria-pressed={active === id}
              onClick={() => setActive(id)}
            >
              <Icon aria-hidden='true' />
              <span>{templates[id].title}</span>
              {active === id && (
                <Check aria-hidden='true' className='ms-auto' />
              )}
            </Button>
          )
        })}
      </div>
      <article className='prompt-preview'>
        <div aria-live='polite' aria-atomic='true'>
          <h2 key={active}>
            <Quote aria-hidden='true' />
            {selected.title}
          </h2>
          <p>{selected.prompt}</p>
        </div>
        <div className='flex flex-wrap gap-3'>
          {canTry && (
            <Button
              role='link'
              render={<Link to='/playground' search={{ template: active }} />}
            >
              {t('Try in playground')} <ArrowRight aria-hidden='true' />
            </Button>
          )}
          <CopyButton
            value={selected.prompt}
            size='default'
            variant='outline'
            aria-label={t('Copy prompt')}
          >
            {t('Copy prompt')}
          </CopyButton>
        </div>
      </article>
    </div>
  )
}
