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
          <Button render={<Link to='/pricing' />} className='marketplace-action'>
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
          >
            <img
              className='marketplace-sculpture'
              src={`/images/marketplace-${item.id}.jpg`}
              width={480}
              height={480}
              loading='lazy'
              decoding='async'
              alt=''
            />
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
