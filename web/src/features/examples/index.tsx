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
import { ArrowUpRight, Check, PenLine } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { PublicLayout } from '@/components/layout'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { type Piece, useCreativeCollections } from './collections'
import { PosterStudio } from './poster-studio'

import '@/styles/creative-examples.css'

function posterUrl(piece: Piece) {
  if (piece.cover === 'cold-brew') return '/images/examples/cold-brew.webp'
  return `/images/examples/${piece.cover}.svg`
}

function CollectionViewer(props: { pieces: Piece[] }) {
  const { t } = useTranslation()
  const [index, setIndex] = useState(0)
  const piece = props.pieces[index]

  return (
    <div className='creative-case'>
      <div
        className='creative-selection'
        role='group'
        aria-label={t('Choose a piece')}
      >
        <h2>{t('Choose a piece')}</h2>
        <div className='creative-choices'>
          {props.pieces.map((item, i) => (
            <Button
              key={item.cover}
              aria-pressed={i === index}
              variant='ghost'
              className='creative-choice'
              onClick={() => setIndex(i)}
            >
              <img src={posterUrl(item)} alt='' width='30' height='40' />
              <span>{item.title}</span>
              {i === index && <Check size={15} aria-hidden='true' />}
            </Button>
          ))}
        </div>
      </div>
      <div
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
        <h2>{t('The prompt')}</h2>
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
      </aside>
    </div>
  )
}

export function CreativeExamples() {
  const { t } = useTranslation()
  const collections = useCreativeCollections()
  return (
    <PublicLayout showMainContainer={false}>
      <main className='creative-gallery'>
        <header className='creative-heading'>
          <h1>{t('Creative examples')}</h1>
          <p>
            {t(
              'Browse posters, listen to original music and read short fiction. Each piece includes its creative brief.'
            )}
          </p>
        </header>
        <Tabs defaultValue='poster'>
          <TabsList
            aria-label={t('Creative examples')}
            className='creative-tabs'
          >
            {collections.map((collection) => (
              <TabsTrigger key={collection.id} value={collection.id}>
                {collection.title}
              </TabsTrigger>
            ))}
          </TabsList>
          {collections.map((collection) => (
            <TabsContent key={collection.id} value={collection.id}>
              <CollectionViewer pieces={collection.pieces} />
            </TabsContent>
          ))}
        </Tabs>
      </main>
    </PublicLayout>
  )
}
