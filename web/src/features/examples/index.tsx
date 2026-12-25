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
  ArrowUpRight,
  LibraryBig,
  AudioLines,
  BookOpen,
  Check,
  Image,
  Palette,
  PenLine,
  Layers,
  Quote,
} from 'lucide-react'
import { useRef, useState, type RefObject } from 'react'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { PublicLayout } from '@/components/layout'
import { Button } from '@/components/ui/button'
import {
  Tabs,
  TabsContent,
  TabsIndicator,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'

import { type Piece, posterColors, useCreativeCollections } from './collections'
import { PosterStudio } from './poster-studio'
import { PromptLibrary } from './prompt-library'
import { exampleTabs } from './prompt-templates'
import { SamplePlayer } from './sample-player'

import '@/styles/creative-examples.css'

const collectionIcons: Record<string, typeof Image> = {
  poster: Image,
  music: AudioLines,
  fiction: BookOpen,
}

function posterUrl(piece: Piece) {
  if (piece.cover === 'cold-brew') return '/images/examples/cold-brew.webp'
  return `/images/examples/${piece.cover}.svg`
}

function MusicSleeve({ piece }: { piece: Extract<Piece, { kind: 'music' }> }) {
  const [playing, setPlaying] = useState(false)
  return (
    <div className='creative-sleeve' data-playing={playing}>
      <div className='record-jacket' aria-hidden='true'>
        <span className='record-disc' />
        <img src={posterUrl(piece)} alt='' width='720' height='900' />
      </div>
      <div className='record-controls'>
        <h3>
          {piece.title}
          <span className='record-meter' aria-hidden='true'>
            <i />
            <i />
            <i />
            <i />
            <i />
          </span>
        </h3>
        <SamplePlayer
          piece={piece}
          label={piece.title}
          playing={playing}
          onPlayingChange={setPlaying}
        />
      </div>
    </div>
  )
}

function CollectionViewer(props: {
  pieces: Piece[]
  collections: ReturnType<typeof useCreativeCollections>
  cover: Piece['cover']
  onSelect: (piece: Piece) => void
  stage: RefObject<HTMLDivElement | null>
}) {
  const { t } = useTranslation()
  const piece =
    props.pieces.find((item) => item.cover === props.cover) ?? props.pieces[0]
  const related = props.collections.flatMap(({ id, title, pieces }) => {
    const work = pieces.find(
      (item) => item.cover === piece.cover && item.kind !== piece.kind
    )
    return work ? [{ work, title, Icon: collectionIcons[id] }] : []
  })

  return (
    <div className='creative-case'>
      <div
        className='creative-selection'
        role='group'
        aria-label={t('Choose a piece')}
      >
        <h2>{t('Choose a piece')}</h2>
        <div className='creative-choices'>
          {props.pieces.map((item) => (
            <Button
              key={item.cover}
              aria-pressed={piece.cover === item.cover}
              variant='ghost'
              className='creative-choice'
              onClick={() => props.onSelect(item)}
            >
              <img src={posterUrl(item)} alt='' width='30' height='40' />
              <span>{item.title}</span>
              {piece.cover === item.cover && (
                <Check size={15} aria-hidden='true' />
              )}
            </Button>
          ))}
        </div>
      </div>
      <div
        ref={props.stage}
        tabIndex={-1}
        aria-label={piece.title}
        role='group'
        className='creative-mount'
        data-cover={piece.cover}
        data-kind={piece.kind}
      >
        {piece.kind === 'poster' && (
          <a
            key={piece.cover}
            className='creative-print-link'
            href={posterUrl(piece)}
            target='_blank'
            rel='noreferrer'
            aria-label={`${t('Open full-size poster')} · ${piece.title}`}
          >
            <img
              className='creative-print'
              width='720'
              height='900'
              src={posterUrl(piece)}
              alt={piece.title}
            />
            <span className='creative-expand' aria-hidden='true'>
              <ArrowUpRight size={16} />
              {t('Open full-size poster')}
            </span>
          </a>
        )}
        {piece.kind === 'music' && (
          <MusicSleeve key={piece.audio} piece={piece} />
        )}
        {piece.kind === 'fiction' && (
          <article key={piece.cover} className='creative-story'>
            <h3>{piece.title}</h3>
            {piece.paragraphs.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </article>
        )}
      </div>
      <aside className='creative-brief'>
        <h2>
          <Quote size={17} aria-hidden='true' />
          {t('The prompt')}
        </h2>
        <p>{piece.prompt}</p>
        <div className='flex flex-wrap items-center gap-2'>
          {piece.cover === 'cold-brew' && <PosterStudio />}
          {piece.kind === 'fiction' && (
            <Button
              role='link'
              render={
                <Link to='/playground' search={{ story: piece.storyId }} />
              }
            >
              <PenLine aria-hidden='true' />
              {t('Write my version')}
            </Button>
          )}
          <CopyButton
            value={piece.prompt}
            size='default'
            variant='outline'
            aria-label={t('Copy prompt')}
          >
            {t('Copy prompt')}
          </CopyButton>
        </div>
        {piece.kind === 'poster' && (
          <div className='creative-supplement'>
            <h2>
              <Palette size={17} aria-hidden='true' />
              {t('Color')}
            </h2>
            <div className='poster-palette'>
              {posterColors[piece.cover].map((color) => (
                <CopyButton
                  key={color}
                  value={color}
                  variant='ghost'
                  size='sm'
                  aria-label={color}
                  tooltip={t('Copy to clipboard')}
                >
                  <span aria-hidden='true' style={{ backgroundColor: color }} />
                  {color}
                </CopyButton>
              ))}
            </div>
          </div>
        )}
        {related.length > 0 && (
          <div className='creative-supplement'>
            <h2>
              <Layers size={17} aria-hidden='true' />
              {t('More')}
            </h2>
            {related.map(({ work, title, Icon }) => (
              <Button
                variant='ghost'
                className='creative-companion'
                key={work.kind}
                onClick={() => props.onSelect(work)}
              >
                <Icon aria-hidden='true' />
                <span>{title}</span>
                <strong>{work.title}</strong>
                <ArrowUpRight aria-hidden='true' />
              </Button>
            ))}
          </div>
        )}
      </aside>
    </div>
  )
}

type ExampleTab = (typeof exampleTabs)[number]

export function CreativeExamples({
  tab,
  selectedCover,
  onTabChange,
}: {
  tab?: ExampleTab
  selectedCover?: Piece['cover']
  onTabChange?: (next: ExampleTab, cover: Piece['cover']) => void
} = {}) {
  const { t } = useTranslation()
  const collections = useCreativeCollections()
  const [localTab, setLocalTab] = useState<ExampleTab>('poster')
  const active = tab ?? localTab
  const [localCover, setLocalCover] = useState<Piece['cover']>('night-train')
  const cover = selectedCover ?? localCover
  function setActive(next: ExampleTab, preferred = cover) {
    const pieces = collections.find(
      (collection) => collection.id === next
    )?.pieces
    const target =
      pieces?.find((work) => work.cover === preferred) ?? pieces?.[0]
    const nextCover = target?.cover ?? preferred
    if (onTabChange) onTabChange(next, nextCover)
    else {
      setLocalTab(next)
      setLocalCover(nextCover)
    }
  }
  const stage = useRef<HTMLDivElement>(null)
  function selectWork(piece: Piece) {
    setActive(piece.kind, piece.cover)
    if (piece.kind !== active) {
      requestAnimationFrame(() => {
        stage.current?.focus({ preventScroll: true })
        stage.current?.scrollIntoView?.({ block: 'nearest' })
      })
    }
  }
  return (
    <PublicLayout showMainContainer={false}>
      <main className='creative-gallery'>
        <Tabs
          value={active}
          onValueChange={(value) => {
            const next = exampleTabs.find((id) => id === value)
            if (next) setActive(next)
          }}
          className='creative-workspace'
        >
          <header className='creative-heading'>
            <div>
              <h1>{t('Creative examples')}</h1>
              <p className='switch-description'>
                <span aria-hidden={active === 'prompts'}>
                  {t(
                    'Browse posters, listen to original music and read short fiction. Each piece includes its creative brief.'
                  )}
                </span>
                <span aria-hidden={active !== 'prompts'}>
                  {t(
                    'Choose a task and replace the text in brackets with your own details.'
                  )}
                </span>
              </p>
            </div>
            <TabsList
              aria-label={t('Creative examples')}
              className='creative-tabs'
            >
              {collections.map((collection) => {
                const Icon = collectionIcons[collection.id] ?? Image
                return (
                  <TabsTrigger key={collection.id} value={collection.id}>
                    <Icon aria-hidden='true' size={17} />
                    {collection.title}
                  </TabsTrigger>
                )
              })}
              <TabsTrigger value='prompts'>
                <LibraryBig aria-hidden='true' size={17} />
                {t('Prompt library')}
              </TabsTrigger>
              <TabsIndicator />
            </TabsList>
          </header>
          {collections.map((collection) => (
            <TabsContent key={collection.id} value={collection.id}>
              <CollectionViewer
                pieces={collection.pieces}
                collections={collections}
                cover={cover}
                onSelect={selectWork}
                stage={stage}
              />
            </TabsContent>
          ))}
          <TabsContent value='prompts'>
            <PromptLibrary />
          </TabsContent>
        </Tabs>
      </main>
    </PublicLayout>
  )
}
