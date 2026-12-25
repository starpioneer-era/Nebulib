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
import { useTranslation } from 'react-i18next'

import type { StoryExampleId } from './story-drafts'

export const exampleCovers = [
  'night-train',
  'tide-table',
  'after-hours',
  'cold-brew',
] as const

export type Piece = {
  cover: (typeof exampleCovers)[number]
  title: string
  prompt: string
} & (
  | { kind: 'poster' }
  | { kind: 'music'; audio: string; seconds: number; bars: number[] }
  | { kind: 'fiction'; storyId: StoryExampleId; paragraphs: string[] }
)

export const posterColors: Record<Piece['cover'], string[]> = {
  'night-train': ['#101F30', '#F7E5BB', '#F05436'],
  'tide-table': ['#144E50', '#84BBAD', '#BBBC9B'],
  'after-hours': ['#F58447', '#132F50', '#FFF0CE'],
  'cold-brew': ['#102624', '#CE8746', '#FFF0BA'],
}

export function useCreativeCollections() {
  const { t } = useTranslation()
  const posters: Piece[] = [
    {
      kind: 'poster',
      cover: 'night-train',
      title: t('Night Train'),
      prompt: t(
        'Design a night railway poster around the 23:48 departure. Make the rails and the title part of one composition, using midnight blue, paper white and signal orange.'
      ),
    },
    {
      kind: 'poster',
      cover: 'tide-table',
      title: t('Tide Table'),
      prompt: t(
        'Design a coastal survey poster. Build a fictional shoreline from contour lines, tide marks and a restrained chart legend.'
      ),
    },
    {
      kind: 'poster',
      cover: 'after-hours',
      title: t('After Hours'),
      prompt: t(
        'Design an experimental jazz poster called After Hours. Give the lettering a syncopated rhythm and use overlapping forms like instruments trading phrases.'
      ),
    },
    {
      kind: 'poster',
      cover: 'cold-brew',
      title: t('Osmanthus cold brew'),
      prompt: t(
        'Frame a glass of cold brew in amber light. Leave room below for the product name and a short line about the offer.'
      ),
    },
  ]
  // Durations and 72 RMS levels from the bundled MP3s, available without fetching any audio.
  const music: Piece[] = [
    {
      kind: 'music',
      cover: 'night-train',
      title: t('Night Train'),
      audio: '/audio/night-train-demo.mp3',
      seconds: 14.25,
      bars: [
        16, 29, 26, 25, 22, 19, 23, 19, 17, 24, 22, 17, 16, 22, 18, 23, 25, 26,
        23, 18, 12, 23, 19, 17, 23, 20, 13, 10, 8, 4, 25, 30, 25, 19, 14, 29,
        24, 22, 26, 23, 21, 16, 10, 21, 18, 30, 23, 26, 20, 15, 18, 21, 17, 10,
        23, 23, 17, 28, 24, 19, 16, 13, 10, 7, 5, 3, 2, 2, 2, 2, 2, 2,
      ],
      prompt: t(
        'Compose a short instrumental for a late train pulling away. Give it a gentle pulse, a warm melody and a quiet ending. Leave out vocals.'
      ),
    },
    {
      kind: 'music',
      cover: 'after-hours',
      title: t('After Hours'),
      audio: '/audio/after-hours-demo.mp3',
      seconds: 19.333,
      bars: [
        25, 22, 26, 20, 24, 23, 21, 18, 24, 27, 20, 24, 18, 23, 20, 27, 16, 30,
        21, 26, 22, 27, 23, 22, 17, 25, 23, 26, 23, 21, 24, 20, 21, 13, 25, 21,
        27, 18, 26, 21, 24, 18, 26, 23, 25, 23, 21, 22, 23, 23, 19, 28, 20, 26,
        19, 26, 18, 27, 22, 30, 24, 24, 18, 24, 25, 19, 15, 3, 2, 2, 2, 2,
      ],
      prompt: t(
        'Write a short late-night jazz cue with upright bass, brushed drums and a loose swing. Leave space between phrases and finish on a soft chord.'
      ),
    },
  ]
  const fiction: Piece[] = [
    {
      kind: 'fiction',
      storyId: 'return-ticket',
      cover: 'night-train',
      title: t('The return ticket'),
      prompt: t(
        'Tell a story through two bedtime voice messages and the things a mother finds by the door when she comes home on the last train.'
      ),
      paragraphs: [
        t(
          'On the 23:48 home, Lan played the two messages her daughter had left at bedtime. The first came out in a rush. “Mum, bring me seven train tickets when you come home.”'
        ),
        t(
          'The second was barely a minute later. “One will do. I can cut out the rest. Don’t fold it, okay?”'
        ),
        t(
          'The hall light was on when Lan got in. Someone had cut a window in a shoebox and taped the word TICKETS above it. Seven bears stood in line. The last one was curled up in her slipper.'
        ),
        t(
          'She slipped the ticket through the little window and went in barefoot.'
        ),
      ],
    },
    {
      kind: 'fiction',
      storyId: 'low-water',
      cover: 'tide-table',
      title: t('Low water'),
      prompt: t(
        'Tell a seaside story through the eyes of a child. When the tide goes out, Grandma goes looking for something a guest at their inn has lost.'
      ),
      paragraphs: [
        t(
          'When Gran rolled up her trousers, I went for the bucket. We always dug for clams at low tide. This time she walked straight past the clam holes. I nearly bumped into her when she stopped at the big rock.'
        ),
        t(
          'A loop of red string stuck out of the mud. I got a finger under it and pulled up a yellow spade. Yesterday the girl staying downstairs had stood on this very rock, pointing into the water. The water was so muddy we couldn’t even see our toes.'
        ),
        t(
          'We caught her at the door of the inn, suitcase in hand. She took the spade and turned one sandy shoe towards the beach. “Can I dig a bit longer, Dad?” He checked his watch. “Five minutes.”'
        ),
        t(
          'I showed her the shortcut down the steps. We’d barely started digging when her dad turned up, one trouser leg rolled higher than the other. He reached for my bucket. “Where do you want the water?”'
        ),
      ],
    },
  ]
  return [
    { id: 'poster', title: t('Poster'), pieces: posters },
    { id: 'music', title: t('Music'), pieces: music },
    { id: 'fiction', title: t('Short fiction'), pieces: fiction },
  ]
}
