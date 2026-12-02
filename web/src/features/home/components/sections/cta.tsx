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
import { ArrowUpRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'

interface CTAProps {
  className?: string
  isAuthenticated?: boolean
}

export function CTA(props: CTAProps) {
  const { t } = useTranslation()
  return (
    <section
      id='start-building'
      className='landing-cta'
      aria-labelledby='cta-title'
    >
      <div className='landing-shell cta-inner'>
        <div className='cta-copy'>
          <p className='mono-label'>NEW API</p>
          <h2 id='cta-title'>{t('Choose a model and start building')}</h2>
          <p>
            {t(
              'Check available models and pricing, then create an API key in the console to connect your application.'
            )}
          </p>
          <div className='landing-actions'>
            <Button
              size='lg'
              className='landing-button'
              render={
                <Link to={props.isAuthenticated ? '/dashboard' : '/sign-up'} />
              }
            >
              {props.isAuthenticated ? t('Open console') : t('Create account')}
              <ArrowUpRight aria-hidden='true' />
            </Button>
            <Button
              variant='outline'
              size='lg'
              className='landing-button'
              render={<Link to='/pricing' />}
            >
              {t('Models & pricing')}
            </Button>
          </div>
        </div>
        <div className='cta-gateway' aria-hidden='true'>
          <img
            src='/images/cta-gateway.svg'
            alt=''
            width={540}
            height={400}
            loading='lazy'
            decoding='async'
          />
        </div>
        <span className='cta-star' aria-hidden='true'>
          ✳
        </span>
      </div>
    </section>
  )
}
