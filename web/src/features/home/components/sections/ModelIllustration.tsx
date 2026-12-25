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

export function ModelIllustration({
  category,
}: {
  category: Category | 'help'
}) {
  const id = useId()
  const enamel = `url(#${id}-enamel)`
  const glass = `url(#${id}-glass)`
  const warm = 'var(--biz-warm, #f57b38)'
  const deep = 'var(--art-depth)'
  const accent = 'var(--biz-accent)'
  const light = 'var(--art-light)'

  const scenes = {
    help: () => (
      <>
        <g transform='rotate(8 139 45)'>
          <path
            d='M126 26h36q12 0 12 12v19q0 11-11 11h-2l1 10-15-10h-21q-12 0-12-12V38q0-12 12-12'
            fill={warm}
            stroke={warm}
            strokeOpacity='.45'
          />
          <path
            d='M126 22h36q12 0 12 12v19q0 11-11 11h-2l1 10-15-10h-21q-12 0-12-12V34q0-12 12-12'
            fill={glass}
            stroke='white'
          />
          {[135, 145, 155].map((x) => (
            <circle
              key={x}
              className='answer-point'
              cx={x}
              cy='43'
              r='2.25'
              fill='var(--carbon, var(--biz-warm-ink))'
            />
          ))}
        </g>
        <g transform='rotate(-7 91 44)'>
          <path
            d='M75 17h34q16 0 16 16v23q0 15-16 15H88L71 82l1-11q-13-2-13-16V33q0-16 16-16'
            fill={deep}
          />
          <path
            d='M75 14h34q16 0 16 16v23q0 15-16 15H88L71 79l1-11q-13-2-13-16V30q0-16 16-16'
            fill={enamel}
            stroke='white'
            strokeWidth='.85'
          />
          <path
            d='M83 35c2-11 20-11 19 0 0 7-10 7-10 13m0 8v.1'
            stroke='white'
            strokeWidth='5.5'
          />
        </g>
      </>
    ),
    text: () => (
      <>
        <g className='model-page'>
          <path
            d='M95 10h47l17 17v44q0 6-6 6H95q-7 0-7-7V17q0-7 7-7Z'
            fill={glass}
            stroke={light}
            strokeWidth='1.6'
          />
          <path d='M142 10v12q0 5 5 5h12' fill={light} stroke={light} />
          <path
            d='M103 22h24m-24 7h16m23 10h7m-7 8h7m-7 8h5'
            stroke={accent}
            strokeWidth='2.4'
            opacity='.55'
          />
        </g>
        <rect x='55' y='33' width='82' height='54' rx='9' fill={deep} />
        <rect
          x='55'
          y='30'
          width='82'
          height='54'
          rx='9'
          fill={enamel}
          stroke='white'
        />
        <path d='M56 43h80' stroke='white' opacity='.35' />
        <path d='M64 37h.2m6 0h.2m6 0h.2' stroke='white' strokeWidth='3' />
        <path
          d='m80 56-9 7 9 7m23-14 9 7-9 7m-8-16-7 18'
          stroke='white'
          strokeWidth='3.8'
        />
        <rect
          className='model-cursor'
          x='116'
          y='69'
          width='12'
          height='4'
          rx='1.5'
          fill={warm}
        />
      </>
    ),
    images: () => (
      <>
        <g className='model-page'>
          <rect
            x='82'
            y='14'
            width='77'
            height='61'
            rx='7'
            fill={glass}
            stroke={light}
            strokeWidth='1.5'
            transform='rotate(12 121 45)'
          />
        </g>
        <g transform='rotate(-6 104 52)'>
          <rect
            x='60'
            y='20'
            width='88'
            height='64'
            rx='8'
            fill={deep}
            opacity='.55'
          />
          <rect
            x='60'
            y='18'
            width='88'
            height='64'
            rx='8'
            fill='white'
            stroke={light}
            strokeWidth='1.3'
          />
          <clipPath id={`${id}-frame`}>
            <rect x='64' y='22' width='80' height='56' rx='5' />
          </clipPath>
          <g clipPath={`url(#${id}-frame)`}>
            <path fill={glass} d='M64 22h80v56H64z' />
            <circle className='model-sun' cx='121' cy='40' r='10' fill={warm} />
            <path
              d='M64 62 86 43q4-4 8 0l20 18 13-10q4-4 7-1l16 10v21H60Z'
              fill={accent}
              opacity='.55'
            />
            <path d='M59 50q17 0 35 13t55-5v24H59Z' fill={enamel} />
            <path d='M63 75c29-6 53-3 83-22v27H62Z' fill={deep} />
            <path
              d='M83 76q25-1 50-14'
              stroke='white'
              strokeOpacity='.55'
              strokeWidth='1.2'
            />
          </g>
        </g>
      </>
    ),
    audio: () => (
      <>
        <g className='model-vinyl'>
          <circle cx='95' cy='49' r='38' fill={deep} />
          <circle cx='95' cy='48' r='37' fill={`url(#${id}-record)`} />
          {[21, 25, 29, 33].map((r) => (
            <circle
              key={r}
              cx='95'
              cy='48'
              r={r}
              stroke={light}
              strokeOpacity='.34'
              strokeWidth='.9'
            />
          ))}
          <path
            d='M62 45a34 34 0 0 1 18-27m45 44a33 33 0 0 1-15 15'
            stroke='white'
            strokeOpacity='.68'
            strokeWidth='1.4'
          />
          <circle
            cx='95'
            cy='48'
            r='15'
            fill={warm}
            stroke='white'
            strokeWidth='1.2'
          />
          <path d='M86 43a10 10 0 0 1 13-4' stroke='white' strokeWidth='2.2' />
          <circle
            cx='95'
            cy='48'
            r='3.5'
            fill={deep}
            stroke='white'
            strokeWidth='1.5'
          />
        </g>
        <rect
          x='107'
          y='40'
          width='64'
          height='38'
          rx='10'
          fill={deep}
          opacity='.45'
        />
        <rect
          x='107'
          y='38'
          width='64'
          height='38'
          rx='10'
          fill={enamel}
          stroke='white'
          strokeWidth='1.6'
        />
        <g stroke='white' strokeWidth='3.5'>
          {[4, 10, 19, 11, 24, 15, 8, 13, 5].map((h, i) => (
            <path
              key={h}
              className='model-band'
              d={`M${115 + 6 * i} ${57 - h / 2}v${h}`}
            />
          ))}
        </g>
      </>
    ),
    video: () => (
      <>
        <g className='model-page'>
          <rect
            x='80'
            y='12'
            width='75'
            height='56'
            rx='7'
            fill={glass}
            stroke={light}
            strokeWidth='1.4'
          />
          <rect
            x='71'
            y='19'
            width='75'
            height='56'
            rx='7'
            fill={light}
            stroke='white'
          />
        </g>
        <rect x='59' y='28' width='95' height='58' rx='8' fill={deep} />
        <rect
          x='59'
          y='26'
          width='95'
          height='58'
          rx='8'
          fill={enamel}
          stroke='white'
        />
        <path d='M69 27v56m75-56v56' stroke='white' opacity='.42' />
        {[0, 1, 2, 3, 4].map((i) => (
          <path
            key={i}
            d={`M64 ${35 + 10 * i}v2m85-2v2`}
            stroke='white'
            strokeWidth='3.2'
          />
        ))}
        <path d='M98 43q0-4 4-2l18 11q3 2 0 4l-18 11q-4 2-4-2Z' fill='white' />
        <path
          d='M80 75h53'
          stroke='white'
          strokeOpacity='.6'
          strokeWidth='2.6'
        />
        <g className='model-playhead'>
          <circle
            cx='93'
            cy='75'
            r='4'
            fill={warm}
            stroke='white'
            strokeWidth='1.4'
          />
        </g>
      </>
    ),
  }

  return (
    <svg
      aria-hidden='true'
      className='model-illustration'
      viewBox='32 0 160 100'
      fill='none'
      strokeLinecap='round'
      strokeLinejoin='round'
    >
      <defs>
        <linearGradient id={`${id}-enamel`} x1='.18' y1='0' x2='.8' y2='1'>
          <stop stopColor='var(--art-top)' />
          <stop offset='.54' stopColor={accent} />
          <stop offset='1' stopColor={deep} />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1='.65' y1='0' x2='.35' y2='1'>
          <stop stopColor='var(--art-glass-top, white)' />
          <stop offset='1' stopColor={light} />
        </linearGradient>
        {category === 'audio' && (
          <linearGradient id={`${id}-record`} x1='0' y1='.25' x2='1' y2='.8'>
            <stop stopColor={deep} />
            <stop offset='.34' stopColor={accent} />
            <stop offset='.67' stopColor={deep} />
            <stop offset='1' stopColor={accent} />
          </linearGradient>
        )}
        <radialGradient id={`${id}-shadow`}>
          <stop stopColor={accent} stopOpacity='.26' />
          <stop offset='1' stopColor={accent} stopOpacity='0' />
        </radialGradient>
      </defs>
      <ellipse cx='111' cy='91' rx='60' ry='6' fill={`url(#${id}-shadow)`} />
      <g className='model-object'>{scenes[category]()}</g>
    </svg>
  )
}
