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
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { useCapabilityCatalog } from '@/features/pricing/capability-catalog'

import '@/styles/marketplace-scene.css'

// Coordinates follow the illuminated edges of the square marketplace artwork.
const exhibitEdges = {
  text: {
    rim: 'M61 348V163Q61 76 131 55L309 31Q397 18 399 124L398 322 M190 344V189Q190 172 203 166L299 152L334 182V318Q334 334 318 337L205 355Q191 357 190 344 M61 337Q40 341 40 350V383Q40 389 48 393L127 437Q145 448 172 446L423 404Q447 401 447 387V366Q447 355 434 353',
    bevel:
      'M111 361V169Q111 106 170 87L307 68Q374 59 375 136V326 M299 153V183L333 182 M48 353L140 403Q158 411 180 405L427 364',
  },
  images: {
    rim: 'M65 314Q48 310 48 295V95Q47 72 66 67L258 47Q281 43 287 62L288 88 M126 340Q105 338 105 323V130Q106 107 125 102L308 83Q333 81 338 99V120 M181 358Q161 360 161 340V164Q161 139 181 133L380 115Q404 116 406 140V317Q407 335 391 338Z M48 309Q31 314 31 324V345Q31 352 39 357L140 404Q162 413 185 410L434 379Q450 376 450 364V343Q450 334 407 319',
    bevel:
      'M183 343L382 323Q392 322 392 310V147 M35 326L149 379Q164 386 184 383L439 349',
  },
  audio: {
    rim: 'M65 322V364C65 420 414 422 415 364V322 M65 322C65 303 117 287 189 282 M289 282C361 287 415 302 415 322',
    bevel: 'M65 322C66 376 414 376 415 322',
  },
  video: {
    rim: 'M237 86Q241 67 264 70L392 96Q408 101 409 117V221Q409 239 393 243L378 244 M177 106Q176 84 200 85L353 118Q378 124 378 147V256Q377 279 351 280 M108 99Q91 101 86 125V255Q86 278 108 286L307 325Q333 329 346 304L350 176Q350 150 330 140L130 100Z M87 276L47 309Q38 315 39 329V358Q39 368 50 371L313 421Q338 424 352 411L419 330Q425 321 424 311V291Q424 280 397 276',
    bevel:
      'M111 116L314 157Q331 161 330 180L327 292Q326 310 312 309L112 270 M43 329L326 382Q347 385 358 370L421 295',
  },
}

const waveformBars = [
  [38, 191, 15, 24],
  [56, 178, 20, 49],
  [79, 165, 20, 72],
  [101, 151, 25, 94],
  [128, 133, 25, 125],
  [157, 113, 30, 160],
  [191, 96, 28, 186],
  [222, 69, 36, 232],
  [262, 96, 28, 185],
  [293, 115, 29, 157],
  [326, 136, 25, 121],
  [354, 152, 24, 94],
  [381, 168, 20, 68],
  [404, 181, 20, 46],
  [427, 194, 16, 22],
]

function ExhibitContour({ category }: { category: keyof typeof exhibitEdges }) {
  const { rim, bevel } = exhibitEdges[category]
  return (
    <svg
      className='marketplace-contour'
      viewBox='0 0 480 480'
      aria-hidden='true'
      focusable='false'
    >
      <path d={rim} />
      {category === 'audio' &&
        waveformBars.map(([x, y, width, height]) => (
          <rect
            key={x}
            x={x}
            y={y}
            width={width}
            height={height}
            rx={width / 2}
          />
        ))}
      <path className='marketplace-contour-bevel' d={bevel} />
    </svg>
  )
}

export function MarketplaceScene() {
  const { t } = useTranslation()
  const categories = useCapabilityCatalog()
  return (
    <section
      id='marketplace'
      className='marketplace-scene'
      aria-labelledby='marketplace-heading'
    >
      <header>
        <h2 id='marketplace-heading'>{t('Model marketplace')}</h2>
        <p>{t('Compare models and prices')}</p>
        <div className='marketplace-actions'>
          <Button
            render={<Link to='/pricing' />}
            className='marketplace-action'
          >
            {t('Models & pricing')} <ArrowRight aria-hidden='true' />
          </Button>
          <Button variant='outline' render={<Link to='/examples' />}>
            {t('Creative examples')}
          </Button>
        </div>
      </header>
      <div className='marketplace-orbit'>
        {categories.map((item) => (
          <Link
            key={item.id}
            to='/pricing'
            search={{ category: item.id }}
            className='marketplace-category'
            data-category={item.id}
          >
            <span className='marketplace-sculpture'>
              <img
                src={`/images/marketplace-${item.id}.jpg`}
                width={480}
                height={480}
                loading='lazy'
                decoding='async'
                alt=''
              />
              <ExhibitContour category={item.id} />
            </span>
            <div className='marketplace-plaque'>
              <strong>{item.label}</strong>
              <span>{item.title}</span>
              <ArrowUpRight aria-hidden='true' className='marketplace-arrow' />
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
