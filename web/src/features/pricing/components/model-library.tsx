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
import { Bookmark, History } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import {
  useLibraryOwner,
  useModelLibrary,
  emptyLibrary,
} from '@/stores/model-library-store'

import type { PricingModel } from '../types'

export function ModelBookmark(props: { name: string }) {
  const { t } = useTranslation()
  const owner = useLibraryOwner()
  const saved = useModelLibrary(
    (state) => state.users[owner]?.saved.includes(props.name) ?? false
  )
  const change = useModelLibrary((state) => state.change)
  const label = t('Bookmark {{model}}', { model: props.name })
  return (
    <Button
      type='button'
      variant='ghost'
      size='icon-sm'
      className='aria-pressed:text-primary size-8 shrink-0'
      title={label}
      aria-label={label}
      aria-pressed={saved}
      onClick={() => change(owner, 'save', props.name)}
    >
      <Bookmark aria-hidden='true' fill={saved ? 'currentColor' : 'none'} />
    </Button>
  )
}

export function ModelLibrary(props: {
  models: PricingModel[]
  onSelect: (name: string) => void
}) {
  const { t } = useTranslation()
  const owner = useLibraryOwner()
  const library = useModelLibrary((state) => state.users[owner] ?? emptyLibrary)
  const change = useModelLibrary((state) => state.change)
  const [view, setView] = useState<'saved' | 'recent' | null>(null)
  if (!library.saved.length && !library.recent.length) return null
  const available = new Set(props.models.map((model) => model.model_name))
  const saved = library.saved.filter((name) => available.has(name))
  const recent = library.recent.filter((name) => available.has(name))
  if (!saved.length && !recent.length) return null
  const list = view === null ? [] : { saved, recent }[view]
  return (
    <div className='catalog-library'>
      {saved.length > 0 && (
        <Button
          variant='ghost'
          size='sm'
          aria-expanded={view === 'saved'}
          onClick={() => setView(view === 'saved' ? null : 'saved')}
        >
          <Bookmark aria-hidden='true' />
          {t('Bookmarked models')}
        </Button>
      )}
      {recent.length > 0 && (
        <Button
          variant='ghost'
          size='sm'
          aria-expanded={view === 'recent'}
          onClick={() => setView(view === 'recent' ? null : 'recent')}
        >
          <History aria-hidden='true' />
          {t('Recently viewed')}
        </Button>
      )}
      {list.length > 0 && (
        <div className='library-list'>
          {list.map((name) => (
            <Button
              key={name}
              variant='outline'
              size='sm'
              onClick={() => props.onSelect(name)}
            >
              <span className='truncate'>{name}</span>
            </Button>
          ))}
          {view === 'recent' && (
            <Button
              variant='ghost'
              size='sm'
              onClick={() => {
                change(owner, 'clear')
                setView(null)
              }}
            >
              {t('Clear')}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
