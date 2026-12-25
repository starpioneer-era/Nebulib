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
import { useLocation } from '@tanstack/react-router'
import { ArrowUpRight, BookOpen, Search, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { EmptyState } from '@/components/empty-state'
import { ErrorState } from '@/components/error-state'
import { PublicLayout } from '@/components/layout'
import { Footer } from '@/components/layout/components/footer'
import { LoadingState } from '@/components/loading-state'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { getGatewayBaseUrl } from '@/features/home/lib/gateway-address'
import { useMediaQuery } from '@/hooks/use-media-query'
import { useStatus } from '@/hooks/use-status'
import { modelSelectionSchema } from '@/lib/model-selection'

import { DocsDirectory, type SiteDocTopic } from './components/docs-directory'
import { DocsTopicContent } from './components/topic-content'
import { UpstreamArticle } from './components/upstream-article'
import { docsLanguage, upstreamIndexOptions } from './lib/upstream-docs'

import '@/styles/site-design.css'
import '@/styles/docs-trial.css'
import '@/styles/docs-reading.css'

export function DocsPage() {
  const { t, i18n } = useTranslation()
  const { status } = useStatus()
  const [search, setSearch] = useState('')
  const [retryingDirectory, setRetryingDirectory] = useState(false)
  const [mobileOpen, setMobileOpen] = useState<string[]>([])
  const desktop = useMediaQuery('(min-width: 768px)')
  const location = useLocation()
  const topicHash = location.hash
  const requestedModel = modelSelectionSchema.parse(location.search.model)
  const requestedDoc =
    typeof location.search.doc === 'string' ? location.search.doc : undefined
  const language = docsLanguage(i18n.resolvedLanguage || i18n.language)
  const documents = useQuery(upstreamIndexOptions(language))
  const originalDocsUrl = `https://docs.newapi.pro/${language}`
  const baseUrl = getGatewayBaseUrl(
    status?.server_address,
    window.location.origin
  )
  let referenceUrl = 'https://docs.newapi.pro'
  try {
    const configured = new URL(
      typeof status?.docs_link === 'string' ? status.docs_link.trim() : ''
    )
    if (
      ['http:', 'https:'].includes(configured.protocol) &&
      !configured.username &&
      !configured.password &&
      !(
        configured.origin === window.location.origin &&
        configured.pathname.replace(/\/+$/, '') === '/docs'
      )
    ) {
      referenceUrl = configured.href
    }
  } catch {
    // Keep the upstream reference when the optional site URL is unset or invalid.
  }

  const topics: SiteDocTopic[] = [
    {
      id: 'quickstart',
      title: t('Quickstart'),
      description: t(
        'Choose a model, check your balance, and create a key. Then use the API example or configure a compatible client.'
      ),
      keywords: 'start model key',
    },
    {
      id: 'api-setup',
      title: t('API setup'),
      description: t(
        'Find your API address and the fields needed for a request.'
      ),
      keywords: 'api curl base url',
    },
    {
      id: 'clients',
      title: t('Client setup'),
      description: t(
        'Use this platform with a compatible third-party application.'
      ),
      keywords: 'Cherry Studio CC Switch',
    },
    {
      id: 'billing',
      title: t('Billing guide'),
      description: t(
        'Your balance pays for model requests made through this platform. Check the model rate, billing unit, and payment total before spending.'
      ),
      keywords: 'billing wallet',
    },
    {
      id: 'troubleshooting',
      title: t('Troubleshooting'),
      description: t(
        'Check the response message before changing your configuration.'
      ),
      keywords: '401 403 404 429 502 503 504 error timeout',
    },
  ]

  const query = search.trim().toLowerCase()
  const matchingTopics = topics.filter((topic) =>
    `${topic.title} ${topic.description} ${topic.keywords}`
      .toLowerCase()
      .includes(query)
  )
  const groups = (documents.data?.groups ?? [])
    .map((group) => ({
      ...group,
      pages: group.pages.filter((page) =>
        `${page.title} ${page.description} ${page.id}`
          .toLowerCase()
          .includes(query)
      ),
    }))
    .filter((group) => group.pages.length > 0)
  const matchingPages = groups.flatMap((group) => group.pages)
  const localRequested = !requestedDoc
  let selectedTopic = localRequested
    ? (matchingTopics.find(
        (topic) => topic.id === (topicHash || 'quickstart')
      ) ?? matchingTopics[0])
    : undefined
  let selectedPage = !localRequested
    ? matchingPages.find(
        (page) => page.id === (requestedDoc ?? documents.data?.defaultId)
      )
    : undefined
  if (query && !selectedTopic && !selectedPage) {
    selectedTopic = matchingTopics[0]
    if (!selectedTopic) selectedPage = matchingPages[0]
  }
  const selectedId = selectedPage?.id ?? selectedTopic?.id
  const handleRetryDirectory = async () => {
    if (retryingDirectory || documents.isFetching) return
    setRetryingDirectory(true)
    try {
      await documents.refetch()
    } finally {
      setRetryingDirectory(false)
    }
  }
  // A readable article should not hide a failed or pending project directory.
  const showDirectoryRequestState = localRequested || !!selectedPage || !!query
  let directoryRequestNotice: ReactNode = null
  if (showDirectoryRequestState && (documents.isError || retryingDirectory)) {
    directoryRequestNotice = (
      <Alert
        className='mt-3 min-w-0'
        aria-label={t('Project documentation')}
        aria-busy={retryingDirectory || documents.isFetching}
      >
        <AlertTitle>{t('Project documentation')}</AlertTitle>
        <AlertDescription>
          {t('Documentation could not be loaded')}
        </AlertDescription>
        <Button
          type='button'
          variant='outline'
          size='sm'
          className='mt-2 h-auto min-h-8 justify-self-start whitespace-normal'
          disabled={retryingDirectory || documents.isFetching}
          onClick={() => void handleRetryDirectory()}
        >
          {retryingDirectory || documents.isFetching
            ? t('Retrying…')
            : t('Retry')}
        </Button>
      </Alert>
    )
  } else if (showDirectoryRequestState && documents.isPending) {
    directoryRequestNotice = (
      <div
        role='status'
        aria-label={t('Project documentation')}
        className='mt-3 p-2'
      >
        <LoadingState inline size='sm' message={t('Loading...')} />
      </div>
    )
  }
  const directory = (
    <>
      <DocsDirectory
        model={requestedModel}
        language={language}
        revision={documents.data?.revision}
        topics={matchingTopics}
        groups={groups}
        selectedId={selectedId}
        upstream={!!selectedPage}
        searching={!!query}
        onSelect={() => setMobileOpen([])}
      />
      {directoryRequestNotice}
    </>
  )

  let article: ReactNode
  if (selectedTopic) {
    article = (
      <section
        id={selectedTopic.id}
        key={selectedTopic.id}
        className='docs-article'
        aria-labelledby={`docs-${selectedTopic.id}-title`}
      >
        <div className='docs-article-heading'>
          <h2 id={`docs-${selectedTopic.id}-title`}>{selectedTopic.title}</h2>
        </div>
        <p className='docs-article-intro'>{selectedTopic.description}</p>
        <DocsTopicContent
          topicId={selectedTopic.id}
          baseUrl={baseUrl}
          model={requestedModel}
        />
      </section>
    )
  } else if (selectedPage && documents.data) {
    article = (
      <UpstreamArticle
        key={`${language}-${selectedPage.id}`}
        model={requestedModel}
        language={language}
        index={documents.data}
        page={selectedPage}
      />
    )
  } else if (documents.isPending && !query) {
    article = <LoadingState />
  } else if (documents.isError && !query) {
    article = (
      <ErrorState
        title={t('Documentation could not be loaded')}
        description={t('Read the original documentation or try again.')}
        onRetry={() => void documents.refetch()}
      />
    )
  } else if (!query && requestedDoc) {
    article = (
      <EmptyState
        icon={BookOpen}
        title={t('This article is unavailable in the selected language.')}
      />
    )
  } else {
    article = (
      <EmptyState
        icon={Search}
        title={t('No matching topics')}
        description={t('Try a topic such as API, client, or billing.')}
        action={
          <Button variant='outline' onClick={() => setSearch('')}>
            {t('Clear search')}
          </Button>
        }
      />
    )
  }

  return (
    <div className='site-design-surface docs-ui-trial'>
      <PublicLayout showMainContainer={false}>
        <main className='docs-page-shell'>
          <header className='docs-page-intro'>
            <div>
              <p className='docs-eyebrow'>
                <BookOpen size={15} aria-hidden='true' />{' '}
                <strong>nebulib</strong>
                <span aria-hidden='true'>·</span> New API / {t('Docs')}
              </p>
              <h1>{t('Documentation center')}</h1>
              <p className='docs-page-description'>
                {t(
                  "Start with this site's quickstart, then explore the full project documentation."
                )}
              </p>
            </div>
            <a
              className='docs-reference-link'
              href={originalDocsUrl}
              target='_blank'
              rel='noopener noreferrer'
            >
              {t('Original documentation')}
              <ArrowUpRight size={16} aria-hidden='true' />
            </a>
          </header>
          <div className='docs-reading-layout'>
            <aside className='docs-sidebar'>
              <label className='docs-search-label' htmlFor='docs-search'>
                {t('Search documentation')}
              </label>
              <div className='docs-search-field'>
                <Search size={16} aria-hidden='true' />
                <Input
                  id='docs-search'
                  type='search'
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value)
                    if (event.target.value) setMobileOpen(['contents'])
                  }}
                  aria-label={t('Search documentation')}
                  aria-describedby='docs-search-hint'
                />
                {search && (
                  <Button
                    variant='ghost'
                    size='icon'
                    aria-label={t('Clear search')}
                    onClick={() => setSearch('')}
                  >
                    <X size={15} aria-hidden='true' />
                  </Button>
                )}
              </div>
              <p id='docs-search-hint' className='docs-search-hint'>
                {t('Search by title or keyword.')}
              </p>
              {desktop ? (
                <div className='docs-desktop-directory'>{directory}</div>
              ) : (
                <Accordion
                  className='docs-mobile-directory'
                  value={mobileOpen}
                  onValueChange={setMobileOpen}
                >
                  <AccordionItem value='contents'>
                    <AccordionTrigger>
                      {t('Documentation contents')}
                    </AccordionTrigger>
                    <AccordionContent>{directory}</AccordionContent>
                  </AccordionItem>
                </Accordion>
              )}
              <div className='docs-sidebar-note'>
                <BookOpen size={16} aria-hidden='true' />
                <p>{t('Need endpoint details or deployment instructions?')}</p>
                <a
                  href={referenceUrl}
                  target='_blank'
                  rel='noopener noreferrer'
                >
                  {t('Full API reference')}
                  <ArrowUpRight size={13} aria-hidden='true' />
                </a>
              </div>
            </aside>
            <div className='docs-article-list'>
              <div className='docs-reader-toolbar'>
                <span>
                  {selectedTopic ? t('Site guide') : t('Project documentation')}
                </span>
                <span role='status'>
                  {t('Topics: {{count}}', {
                    count: matchingTopics.length + matchingPages.length,
                  })}
                </span>
              </div>
              {article}
            </div>
          </div>
        </main>
        <Footer />
      </PublicLayout>
    </div>
  )
}
