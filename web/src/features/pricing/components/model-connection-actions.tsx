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
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'

import type { PricingModel } from '../types'

export function ModelConnectionActions(props: { model: PricingModel }) {
  const { t } = useTranslation()
  const canUsePlayground =
    props.model.supported_endpoint_types?.includes('openai')

  return (
    <div className='flex flex-wrap gap-2'>
      {canUsePlayground && (
        <Button
          role='link'
          className='min-h-10 text-center whitespace-normal'
          render={
            <Link to='/playground' search={{ model: props.model.model_name }} />
          }
        >
          {t('Try in playground')}
        </Button>
      )}
      <Button
        role='link'
        className='min-h-10 text-center whitespace-normal'
        variant={canUsePlayground ? 'outline' : 'default'}
        render={
          <Link
            to='/docs'
            search={{ model: props.model.model_name }}
            hash='api-setup'
          />
        }
      >
        {t('View integration guide')}
      </Button>
    </div>
  )
}
