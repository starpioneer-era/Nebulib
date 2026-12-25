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
import { Link, useLocation, useNavigate } from '@tanstack/react-router'
import { memo, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'

import { ErrorState } from '@/components/error-state'
import { LoadingState } from '@/components/loading-state'
import { Markdown } from '@/components/ui/markdown'

import {
  upstreamArticleOptions,
  type DocsLanguage,
  type UpstreamDocIndex,
  type UpstreamDocPage,
} from '../lib/upstream-docs'
import { ArticleNavigator } from './article-navigator'

// Preserve the rendered heading nodes and the reader's scroll anchor on hash changes.
const ArticleMarkdown = memo(Markdown)

interface UpstreamArticleProps {
  model?: string
  language: DocsLanguage
  index: UpstreamDocIndex
  page: UpstreamDocPage
}

export function UpstreamArticle(props: UpstreamArticleProps) {
  const { t } = useTranslation()
  const query = useQuery(
    upstreamArticleOptions(props.language, props.page, props.index.revision)
  )
  const navigate = useNavigate()
  const hash = useLocation({ select: (location) => location.hash })
  const articleRef = useRef<HTMLElement>(null)
  const pages = props.index.groups.flatMap((group) => group.pages)
  const current = pages.findIndex((page) => page.id === props.page.id)
  const previous = pages[current - 1]
  const next = pages[current + 1]
  const documentUrl = `/docs?doc=${encodeURIComponent(props.page.id)}`

  useEffect(() => {
    if (!query.data) return
    const anchor =
      hash &&
      [...(articleRef.current?.querySelectorAll('[id]') ?? [])].find(
        (el) => el.id === hash
      )
    const target = anchor || articleRef.current
    target?.scrollIntoView({ block: 'start' })
  }, [props.page.id, hash, query.data])

  return (
    <section
      ref={articleRef}
      className='docs-article'
      aria-labelledby='upstream-article-title'
    >
      <div className='docs-article-heading'>
        <h2 id='upstream-article-title'>{props.page.title}</h2>
      </div>
      {props.page.description && (
        <p className='docs-article-intro'>{props.page.description}</p>
      )}
      <div className='docs-source-meta'>
        <span>{t('Content from New API documentation')} · CC0 1.0</span>
        <a
          href={props.page.sourceUrl}
          target='_blank'
          rel='noopener noreferrer'
        >
          {t('Read the original')}
        </a>
      </div>
      {query.data && (
        <ArticleNavigator
          content={query.data.content}
          key={[props.language, props.page.id, props.index.revision].join('/')}
        />
      )}
      {query.isPending && <LoadingState />}
      {query.isError && (
        <ErrorState
          title={t('Documentation could not be loaded')}
          description={t('Read the original documentation or try again.')}
          onRetry={() => void query.refetch()}
        />
      )}
      {query.data && (
        <div
          onClick={(event) => {
            if (
              event.button !== 0 ||
              event.metaKey ||
              event.ctrlKey ||
              event.shiftKey ||
              event.altKey
            ) {
              return
            }
            const link = (event.target as Element).closest('a[href]')
            if (!link) return
            const url = new URL(
              link.getAttribute('href') ?? '',
              window.location.origin
            )
            if (
              url.origin !== window.location.origin ||
              url.pathname !== '/docs'
            ) {
              return
            }
            event.preventDefault()
            void navigate({
              to: '/docs',
              search: {
                doc: url.searchParams.get('doc') || undefined,
                model: props.model,
              },
              hash: decodeURIComponent(url.hash.slice(1)),
              resetScroll: false,
            })
          }}
        >
          <ArticleMarkdown
            className='docs-upstream-content'
            baseUrl={props.page.sourceUrl}
            documentUrl={documentUrl}
          >
            {query.data.content}
          </ArticleMarkdown>
        </div>
      )}
      <nav
        className='docs-article-pagination'
        aria-label={t('Project documentation')}
      >
        {previous && (
          <Link
            to='/docs'
            search={{ doc: previous.id, model: props.model }}
            hash=''
            resetScroll={false}
          >
            <span>{t('Previous article')}</span>
            {previous.title}
          </Link>
        )}
        {next && (
          <Link
            to='/docs'
            search={{ doc: next.id, model: props.model }}
            hash=''
            resetScroll={false}
          >
            <span>{t('Next article')}</span>
            {next.title}
          </Link>
        )}
      </nav>
    </section>
  )
}
