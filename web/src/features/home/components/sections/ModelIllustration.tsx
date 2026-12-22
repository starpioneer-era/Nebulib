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
  const deep = 'var(--art-depth)'
  const accent = 'var(--biz-accent)'
  const light = 'var(--art-light)'

  const scenes = {
    help: () => (
      <>
        <g transform='rotate(8 139 45)'>
          <path
            d='M126 26h36q12 0 12 12v19q0 11-11 11h-2l1 10-15-10h-21q-12 0-12-12V38q0-12 12-12'
            fill={light}
            stroke={accent}
            strokeOpacity='.35'
          />
          <path
            d='M126 22h36q12 0 12 12v19q0 11-11 11h-2l1 10-15-10h-21q-12 0-12-12V34q0-12 12-12'
            fill={glass}
            stroke={light}
          />
          <path
            d='M135 43h.1m10 0h.1m10 0h.1'
            stroke={accent}
            strokeWidth='4.5'
          />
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
        <g transform='rotate(10 111 49)'>
          <rect
            x='85'
            y='15'
            width='71'
            height='56'
            rx='9'
            fill={glass}
            stroke={light}
          />
          <path
            d='M136 29h11m-9 8h9m-9 8h5'
            stroke={accent}
            strokeWidth='3'
            opacity='.5'
          />
        </g>
        <g transform='rotate(-7 103 55)'>
          <rect x='64' y='26' width='79' height='60' rx='10' fill={deep} />
          <rect
            x='64'
            y='23'
            width='79'
            height='60'
            rx='10'
            fill={enamel}
            stroke='white'
          />
          <path d='M65 38h77' stroke='white' opacity='.43' />
          <path d='M74 31h.1m6 0h.1m6 0h.1' stroke='white' strokeWidth='3.3' />
          <g stroke='white' strokeWidth='4'>
            <path d='m91 51-10 8 10 8m19-16 10 8-10 8m-7-19-6 22' />
            <path className='model-cursor' d='M124 68h8' stroke={light} />
          </g>
        </g>
      </>
    ),
    images: () => (
      <>
        <rect
          x='82'
          y='17'
          width='74'
          height='59'
          rx='9'
          transform='rotate(12 119 46)'
          fill={glass}
          stroke={light}
        />
        <g transform='rotate(-8 106 52)'>
          <rect x='64' y='20' width='84' height='65' rx='10' fill={deep} />
          <rect
            x='64'
            y='18'
            width='84'
            height='65'
            rx='10'
            fill='white'
            stroke={light}
          />
          <clipPath id={`${id}-frame`}>
            <rect x='68' y='22' width='76' height='57' rx='7' />
          </clipPath>
          <g clipPath={`url(#${id}-frame)`}>
            <path fill={glass} d='M68 22h76v57H68z' />
            <circle className='model-sun' cx='123' cy='40' r='9' fill='white' />
            <path d='m65 66 27-30 34 39v9H65z' fill={accent} opacity='.6' />
            <path d='m77 53 15-17 8 10-9-4-3 5-3-1z' fill='white' />
            <path d='M65 59q17 7 33 3t30-11 20-1v33H65z' fill={enamel} />
            <path d='M67 74q16-11 35-5t45-3v16H67z' fill={deep} opacity='.65' />
          </g>
        </g>
      </>
    ),
    audio: () => (
      <>
        <path d='M74 63v-9a38 38 0 0 1 76 0v9' stroke={deep} strokeWidth='9' />
        <path
          d='M74 59v-8a38 38 0 0 1 76 0v8'
          stroke={enamel}
          strokeWidth='8'
        />
        <path
          d='M74 44a39 39 0 0 1 73-9'
          stroke='white'
          strokeWidth='1.5'
          opacity='.8'
        />
        {[false, true].map((reverse) => (
          <g
            key={String(reverse)}
            transform={reverse ? 'translate(224 0) scale(-1 1)' : undefined}
          >
            <g transform='rotate(-12 79 67)'>
              <rect
                x='64'
                y='53'
                width='21'
                height='29'
                rx='10'
                fill={enamel}
                stroke={light}
              />
              <rect x='73' y='48' width='15' height='38' rx='7.5' fill={deep} />
              <rect
                x='76'
                y='48'
                width='13'
                height='36'
                rx='6.5'
                fill={enamel}
                stroke={light}
              />
              <path d='M68 64v7' stroke='white' strokeWidth='2' opacity='.75' />
            </g>
          </g>
        ))}
        <g stroke={accent} strokeWidth='4.2'>
          {[7, 18, 29, 14, 23, 11, 5].map((h, i) => (
            <path
              key={h}
              className='model-band'
              d={`M${94 + 6 * i} ${61 - h / 2}v${h}`}
            />
          ))}
        </g>
      </>
    ),
    video: () => (
      <g transform='rotate(-5 112 54)'>
        <rect x='71' y='37' width='82' height='49' rx='9' fill={deep} />
        <rect
          x='71'
          y='34'
          width='82'
          height='49'
          rx='9'
          fill={enamel}
          stroke={light}
        />
        <path d='M71 35h82v11H71z' fill={deep} />
        <path
          d='M87 35h10l-8 11H79zm19 0h10l-8 11H98zm19 0h10l-8 11h-10zm19 0h9l-8 11h-9z'
          fill={light}
        />
        <g className='model-clapper'>
          <g transform='rotate(-14 71 36)'>
            <rect
              x='71'
              y='23'
              width='82'
              height='13'
              rx='3'
              fill={enamel}
              stroke={light}
            />
            <path
              d='M79 23h10l8 13H87zm19 0h10l8 13h-10zm19 0h10l8 13h-10zm19 0h10l7 13h-9z'
              fill='white'
            />
          </g>
        </g>
        <circle cx='76' cy='39' r='2.6' fill='white' />
        <path
          d='M105 55q0-3 3-1l15 9q2 1.3 0 2.5l-15 9q-3 2-3-1z'
          fill='white'
        />
      </g>
    ),
  }

  return (
    <svg
      aria-hidden='true'
      className='model-illustration'
      viewBox='0 0 224 100'
      fill='none'
      strokeLinecap='round'
      strokeLinejoin='round'
    >
      <defs>
        <linearGradient id={`${id}-enamel`} x2='.35' y2='1'>
          <stop stopColor={light} />
          <stop offset='.48' stopColor={accent} />
          <stop offset='1' stopColor={deep} />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x2='.8' y2='1'>
          <stop stopColor='white' />
          <stop offset='1' stopColor={light} />
        </linearGradient>
        <radialGradient id={`${id}-shadow`}>
          <stop stopColor={accent} stopOpacity='.26' />
          <stop offset='1' stopColor={accent} stopOpacity='0' />
        </radialGradient>
      </defs>
      <ellipse cx='112' cy='91' rx='57' ry='8' fill={`url(#${id}-shadow)`} />
      <g stroke={accent} opacity='.24'>
        <path
          d='M7 63h18q6 0 11-6l6-7q5-6 11-6h116q7 0 11-5l5-6q4-5 11-5h15'
          strokeDasharray='2 4'
        />
        <path d='M21 72h12q6 0 12-7l5-6q5-6 13-6h102q7 0 12 6l4 5q5 6 13 6h9' />
        <circle cx='18' cy='72' r='2.5' />
        <circle cx='206' cy='70' r='2.5' />
      </g>
      <g className='model-object'>{scenes[category]()}</g>
      <path
        className='model-glint'
        d='M49 15q1 9 9 10-8 1-9 10-1-9-9-10 8-1 9-10'
        fill={accent}
      />
      <path d='M179 74v9m-4.5-4.5h9' stroke={light} strokeWidth='2' />
      <circle cx='170' cy='32' r='2.5' fill={accent} opacity='.55' />
    </svg>
  )
}
