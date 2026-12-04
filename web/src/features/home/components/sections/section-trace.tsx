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
const traces = {
  marketplace: [
    'M8 9h162l24 24h74l12 12h32 M632 9H470l-24 24h-74l-12 12h-32',
    'M74 9l18 18h74l17 17h65 M566 9l-18 18h-74l-17 17h-65',
    'M225 10h48l17 17h60l17-17h48',
  ],
  integration: [
    'M12 36h202l18-18h110l14 14h136l18-18h104',
    'M120 45h102l18-18h97l14 14h146l18-18h50',
    'M305 9h48l14 14h119l18-18h66',
  ],
  footer: [
    'M12 16h125l12 12h67 M624 16H509l-12 12h-68',
    'M58 25h68l13 13h40 M590 25h-69l-13 13h-43',
    'M277 28h25m12 0h12m12 0h25',
  ],
}

export function SectionTrace({ section }: { section: keyof typeof traces }) {
  return (
    <div className={`home-section-trace trace-${section}`} aria-hidden='true'>
      <svg viewBox='0 0 640 54' focusable='false'>
        {traces[section].map((d) => <path key={d} d={d} />)}
        {section === 'marketplace' && (
          <g>
            <circle cx='320' cy='45' r='3' />
            {[304, 314, 324, 334].map((x) => (
              <rect key={x} x={x} y='25' width='4' height='5' rx='1' fill='currentColor' />
            ))}
          </g>
        )}
        {section === 'integration' && (
          <g>
            <circle cx='619' cy='14' r='3' />
            <path d='M551 14v-3 M558 14V8 M565 14V5 M572 14V8 M579 14v-3' />
          </g>
        )}
        {section === 'footer' && (
          <g>
            {[221, 424].map((x) => (
              <g key={x}>
                <circle cx={x} cy='28' r='4.5' />
                <circle cx={x} cy='28' r='1.4' fill='currentColor' stroke='none' />
              </g>
            ))}
          </g>
        )}
      </svg>
    </div>
  )
}
