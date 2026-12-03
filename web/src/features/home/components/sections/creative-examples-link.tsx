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
import { ArrowRight } from 'lucide-react'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'

export function CreativeExamplesLink() {
  const { t } = useTranslation()
  const id = useId()

  return (
    <Link
      to='/examples'
      className='home-examples-link'
      aria-labelledby={id}
      aria-describedby={`${id}-description`}
    >
      <span className='home-examples-art' aria-hidden='true'>
        <img
          className='examples-jazz-print'
          src='/images/examples/after-hours.svg'
          width='32'
          height='40'
          alt=''
        />
        <img
          className='examples-train-print'
          src='/images/examples/night-train.svg'
          width='40'
          height='50'
          alt=''
        />
      </span>
      <span>
        <strong id={id}>{t('Explore creative examples')}</strong>
        <small id={`${id}-description`}>
          {t('Posters, music and short fiction')}
        </small>
      </span>
      <span className='examples-arrow' aria-hidden='true'>
        <ArrowRight size={16} />
      </span>
    </Link>
  )
}
