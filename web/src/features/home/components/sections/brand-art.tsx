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
import { useId } from 'react'

import type { Category } from '@/features/pricing/capability-catalog'

export function Spectrum() {
  const id = useId()
  return (
    <svg
      className='brand-spectrum'
      viewBox='0 0 1600 660'
      preserveAspectRatio='none'
      aria-hidden='true'
    >
      <defs>
        <linearGradient id={id} x1='0' y1='0' x2='1' y2='0'>
          <stop stopColor='var(--ray-start)' stopOpacity='.6' />
          <stop offset='.26' stopColor='var(--ray-mid)' stopOpacity='.28' />
          <stop offset='.49' stopColor='var(--ray-mid)' />
          <stop offset='.8' stopColor='var(--ray-end)' />
          <stop offset='1' stopColor='var(--ray-start)' />
        </linearGradient>
      </defs>
      <g fill='none' stroke={`url(#${id})`}>
        {Array.from({ length: 28 }, (_, i) => (
          <path
            key={i}
            strokeWidth={i % 9 === 0 ? 1.5 : 0.7}
            opacity={i % 9 === 0 ? 0.65 : 0.34}
            d={`M-20 ${460 + i * 5} C260 ${652 - i * 2} 500 ${620 + i * 2} 775 ${384 + i * 7} S1350 ${268 - i * 8} 1620 ${34 + i * 14}`}
          />
        ))}
      </g>
    </svg>
  )
}

// The landscape is decorative. The actual response stays selectable and accessible.
export function NightTrain() {
  const id = useId()
  return (
    <svg
      className='brand-train'
      viewBox='0 0 320 120'
      preserveAspectRatio='xMaxYMax slice'
      aria-hidden='true'
    >
      <defs>
        <radialGradient id={id} cx='.69' cy='.64' r='.67'>
          <stop stopColor='var(--horizon)' />
          <stop offset='.55' stopColor='var(--sky)' />
          <stop offset='1' stopColor='#101731' stopOpacity='0' />
        </radialGradient>
        <pattern
          id={`${id}-lights`}
          width='26'
          height='9'
          patternUnits='userSpaceOnUse'
        >
          <path d='M1 0h23v9H1z' fill='#d7e1ff' />
          <path d='M3 2h19v4H3z' fill='#263457' />
          <path d='M5 3h4m2 0h4m2 0h3' stroke='#ffde8f' strokeWidth='2' />
        </pattern>
      </defs>
      <rect width='320' height='120' fill={`url(#${id})`} />
      <circle cx='219' cy='54' r='22' fill='var(--moon)' opacity='.1' />
      <circle cx='219' cy='54' r='16' fill='var(--moon)' />
      <path
        d='M140 32h1m-19 20h1m59-25h2m66 5h1m24-15h1m24 23h1m-131 3h1m108 6h1'
        stroke='#fff'
        strokeLinecap='round'
      />
      <path
        d='M35 102L117 69 141 75 183 52 222 73 280 43 320 64V120H35Z'
        fill='#465b98'
      />
      <path
        d='M36 112L123 89 161 66 220 91 270 62 282 67 320 47V120H36Z'
        fill='#27386a'
      />
      <path d='M0 120L119 75 205 101 320 64V120Z' fill='#172447' />
      <g transform='translate(143 84) rotate(-4)'>
        <g className='train-cars'>
          <path d='M0 0h118q9 0 19 9H0Z' fill={`url(#${id}-lights)`} />
          <path d='M114 0h6q5 0 16 8H114Z' fill='#ebf3ff' />
          <path d='M119 2h5l5 3h-10Z' fill='#273457' />
          <path d='M0 7H133' stroke='#ff9778' strokeWidth='1.5' />
        </g>
        <path d='M-45 11H185' stroke='#0a142f' strokeWidth='4' />
        <path
          d='M0 12V49M38 12V49M76 12V49M114 12V49M152 12V49'
          stroke='#0a142f'
          strokeWidth='5'
        />
      </g>
      <path
        d='M0 120V84L112 74 167 94 215 115 268 93 320 71V120Z'
        fill='#0d1631'
      />
    </svg>
  )
}

const glyphs = {
  text: (
    <>
      <path d='m16 15-8 8 8 8m15-16 8 8-8 8' />
      <path d='M27 10 20 36' />
    </>
  ),
  images: (
    <>
      <rect x='6' y='8' width='34' height='30' rx='6' />
      <circle cx='17' cy='18' r='3' />
      <path d='m7 33 9-7 5 4 10-11 9 9' />
    </>
  ),
  audio: <path d='M7 20v7m6-13v19m7-26v33m7-28v22m7-17v13m6-10v6' />,
  video: <path d='M12 11q0-6 6-3l20 12q5 3 0 6L18 38q-6 3-6-3Z' />,
}

export function CapabilityMark({ category }: { category: Category }) {
  const id = useId()
  return (
    <svg
      viewBox='0 0 56 48'
      aria-hidden='true'
      className='brand-glyph'
      fill='none'
      strokeWidth='2.7'
      strokeLinecap='round'
      strokeLinejoin='round'
    >
      <defs>
        <linearGradient id={id} x1='0' y1='1' x2='1' y2='0'>
          <stop stopColor='var(--ray-mid)' />
          <stop offset='1' stopColor='var(--ray-end)' />
        </linearGradient>
      </defs>
      <g stroke={`url(#${id})`}>
        <g opacity='.16' transform='translate(9 0)'>
          {glyphs[category]}
        </g>
        <g opacity='.4' transform='translate(4.5 0)'>
          {glyphs[category]}
        </g>
        {glyphs[category]}
      </g>
    </svg>
  )
}
