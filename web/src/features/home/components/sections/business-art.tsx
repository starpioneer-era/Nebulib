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

function DataFlow() {
  // The curves fan out on either side of the demo and converge at the same bend.
  return (
    <g fill='none' stroke='currentColor' strokeWidth='1'>
      {Array.from({ length: 29 }, (_, i) => {
        const t = i / 28
        const path = `M100 ${640 + t * 55}
          C${840 - t * 280} 630 ${410 + t * 310} ${370 - t * 240} 910 ${290 + t * 75}
          S1250 ${320 - t * 390} 1510 ${280 - t * 235}`
        return (
          <g key={i}>
            <path d={path} opacity={0.12 + 0.15 * t} />
            {i % 5 === 1 && (
              <path
                d={path}
                strokeWidth='4'
                strokeLinecap='round'
                strokeDasharray={`0.1 ${109 + i * 3}`}
                strokeDashoffset={i * 12}
                opacity='.7'
              />
            )}
          </g>
        )
      })}
      {Array.from({ length: 14 }, (_, i) => (
        <path
          key={i}
          d={`M300 ${170 - i * 5} C860 ${40 + i * 23} 605 ${845 - i * 24} 1500 ${455 + i * 10}`}
          opacity='.14'
        />
      ))}
    </g>
  )
}

function FrostedGlass() {
  const id = useId()
  return (
    <>
      <defs>
        <linearGradient id={id} x1='0' y1='0' x2='.3' y2='1'>
          <stop stopColor='currentColor' stopOpacity='.03' />
          <stop offset='.46' stopColor='var(--glass-sky)' stopOpacity='.18' />
          <stop offset='.8' stopColor='currentColor' stopOpacity='.26' />
          <stop offset='.96' stopColor='var(--glass-sky)' stopOpacity='.14' />
          <stop offset='1' stopColor='white' stopOpacity='.68' />
        </linearGradient>
        <linearGradient id={`${id}-edge`} x1='0' y1='0' x2='1' y2='.2'>
          <stop stopColor='currentColor' stopOpacity='0' />
          <stop offset='.38' stopColor='currentColor' stopOpacity='.28' />
          <stop offset='.54' stopColor='white' stopOpacity='.9' />
          <stop offset='.85' stopColor='var(--glass-sky)' stopOpacity='.4' />
          <stop offset='1' stopColor='white' />
        </linearGradient>
      </defs>
      <g fill={`url(#${id})`} stroke={`url(#${id}-edge)`} strokeWidth='2'>
        <path d='M220 660 C950 540 408 80 1460 -55 L1460 82 C500 130 940 660 220 660Z' />
        <path d='M260 708 C892 566 424 132 1470 110 L1470 288 C800 76 960 610 260 708Z' />
        <path d='M-10 638 C840 780 1100 264 1450 206 L1450 402 C1000 460 910 826 -10 638Z' />
        <path
          opacity='.7'
          d='M275 654 C960 514 1110 804 1460 192 L1460 635 C950 628 890 718 275 654Z'
        />
      </g>
    </>
  )
}

export function BusinessArt({ variant }: { variant: 'flow' | 'glass' }) {
  return (
    <div className='business-art' data-art={variant} aria-hidden='true'>
      <svg viewBox='0 0 1440 720' preserveAspectRatio='none' focusable='false'>
        {variant === 'flow' ? <DataFlow /> : <FrostedGlass />}
      </svg>
    </div>
  )
}
