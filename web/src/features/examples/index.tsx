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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { type Piece, useCreativeCollections } from './collections'
import { PosterStudio } from './poster-studio'

import '@/styles/creative-examples.css'

const collectionIcons: Record<string, typeof Image> = {
  poster: Image,
  music: AudioLines,
  fiction: BookOpen,
}

const posterColors: Record<Piece['cover'], string[]> = {
  'night-train': ['#101F30', '#F7E5BB', '#F05436'],
  'tide-table': ['#144E50', '#84BBAD', '#BBBC9B'],
  'after-hours': ['#2F164C', '#E7FE54', '#FF7958'],
  'cold-brew': ['#102624', '#CE8746', '#FFF0BA'],
}

function posterUrl(piece: Piece) {
  if (piece.cover === 'cold-brew') return '/images/examples/cold-brew.webp'
  return `/images/examples/${piece.cover}.svg`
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
          <div className='creative-sleeve'>
            <img src={posterUrl(piece)} alt='' width='720' height='900' />
            <div>
              <h3>{piece.title}</h3>
              <audio
                key={piece.audio}
                controls
                preload='none'
                aria-label={piece.title}
                src={piece.audio}
              />
            </div>
          </div>
        )}
        {piece.kind === 'fiction' && (
          <article className='creative-story'>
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

export function CreativeExamples() {
  const { t } = useTranslation()
  const collections = useCreativeCollections()
  const [active, setActive] = useState('poster')
  const [cover, setCover] = useState<Piece['cover']>('night-train')
  const stage = useRef<HTMLDivElement>(null)
  function selectWork(piece: Piece) {
    setCover(piece.cover)
    if (piece.kind !== active) {
      setActive(piece.kind)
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
          onValueChange={(value) => setActive(String(value))}
          className='creative-workspace'
        >
          <header className='creative-heading'>
            <div>
              <h1>{t('Creative examples')}</h1>
              <p>
                {t(
                  'Browse posters, listen to original music and read short fiction. Each piece includes its creative brief.'
                )}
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
        </Tabs>
      </main>
    </PublicLayout>
  )
}
