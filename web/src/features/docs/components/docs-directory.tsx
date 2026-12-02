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
import { useQueryClient } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'

import {
  upstreamArticleOptions,
  type DocsLanguage,
  type UpstreamDocIndex,
  type UpstreamDocPage,
} from '../lib/upstream-docs'
import type { DocsTopicId } from './topic-content'

export interface SiteDocTopic {
  id: DocsTopicId
  title: string
  description: string
  keywords: string
}

interface DocsDirectoryProps {
  model?: string
  language: DocsLanguage
  revision?: string
  topics: SiteDocTopic[]
  groups: UpstreamDocIndex['groups']
  selectedId?: string
  upstream: boolean
  searching: boolean
  onSelect: () => void
}

export function DocsDirectory(props: DocsDirectoryProps) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const prefetchTimer = useRef<number | undefined>(undefined)
  const pointerFocusTarget = useRef<EventTarget | null>(null)

  useEffect(
    () => () => window.clearTimeout(prefetchTimer.current),
    [props.language, props.revision, props.selectedId, props.groups]
  )

  function cancelPendingPrefetch() {
    window.clearTimeout(prefetchTimer.current)
    prefetchTimer.current = undefined
  }

  function prefetchDocument(page: UpstreamDocPage) {
    cancelPendingPrefetch()
    if (!props.revision || (props.upstream && props.selectedId === page.id)) {
      return
    }
    const options = upstreamArticleOptions(props.language, page, props.revision)
    if (queryClient.getQueryData(options.queryKey) !== undefined) return
    void queryClient.prefetchQuery(options)
  }
  const activeGroup = props.groups.find((group) =>
    group.pages.some((page) => page.id === props.selectedId)
  )?.id
  let expandedGroups = activeGroup ? [activeGroup] : []
  if (props.searching) expandedGroups = props.groups.map((group) => group.id)
  return (
    <nav aria-label={t('Documentation topics')} className='docs-topic-nav'>
      {props.topics.length > 0 && (
        <div className='docs-directory-group'>
          <p className='docs-directory-title'>{t('Site guide')}</p>
          {props.topics.map((topic) => (
            <Link
              key={topic.id}
              to='/docs'
              search={{ model: props.model }}
              hash={topic.id}
              resetScroll={false}
              hashScrollIntoView={{ block: 'start' }}
              activeOptions={{ includeHash: true, includeSearch: true }}
              activeProps={{}}
              aria-current={
                !props.upstream && props.selectedId === topic.id
                  ? 'page'
                  : undefined
              }
              className='docs-directory-item'
              onClick={props.onSelect}
            >
              <span className='docs-nav-mark' aria-hidden='true' />
              {topic.title}
            </Link>
          ))}
        </div>
      )}
      {props.groups.length > 0 && (
        <div className='docs-directory-group'>
          <p className='docs-directory-title'>{t('Project documentation')}</p>
          <Accordion
            key={`${activeGroup}-${props.searching}`}
            multiple
            defaultValue={expandedGroups}
          >
            {props.groups.map((group) => (
              <AccordionItem key={group.id} value={group.id}>
                <AccordionTrigger>{group.title}</AccordionTrigger>
                <AccordionContent>
                  {group.pages.map((page) => (
                    <Link
                      key={page.id}
                      to='/docs'
                      search={{ doc: page.id, model: props.model }}
                      hash=''
                      resetScroll={false}
                      activeOptions={{
                        exact: true,
                        includeHash: true,
                        includeSearch: true,
                      }}
                      activeProps={{}}
                      className='docs-directory-item'
                      onMouseEnter={() => {
                        cancelPendingPrefetch()
                        prefetchTimer.current = window.setTimeout(
                          () => prefetchDocument(page),
                          100
                        )
                      }}
                      onMouseLeave={cancelPendingPrefetch}
                      onPointerDown={(event) => {
                        pointerFocusTarget.current = event.currentTarget
                      }}
                      onPointerUp={() => {
                        pointerFocusTarget.current = null
                      }}
                      onPointerCancel={() => {
                        pointerFocusTarget.current = null
                      }}
                      onFocus={(event) => {
                        if (
                          pointerFocusTarget.current !== event.currentTarget
                        ) {
                          prefetchDocument(page)
                        }
                      }}
                      onBlur={cancelPendingPrefetch}
                      onClick={() => {
                        pointerFocusTarget.current = null
                        cancelPendingPrefetch()
                        props.onSelect()
                      }}
                      aria-current={
                        props.upstream && props.selectedId === page.id
                          ? 'page'
                          : undefined
                      }
                    >
                      {page.title}
                    </Link>
                  ))}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      )}
    </nav>
  )
}
