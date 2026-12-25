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
import { useTranslation } from 'react-i18next'

import { formatNumber } from '@/lib/format'

import { API_KEY_STATUSES } from '../constants'

export function ApiKeysSummary({ statuses }: { statuses: readonly number[] }) {
  const { t } = useTranslation()
  if (!statuses.length) return null
  return (
    <div className='keys-distribution'>
      <span>{t('Current page')}</span>
      <ul>
        {Object.values(API_KEY_STATUSES).map(({ value, label, variant }) => (
          <li key={value} data-tone={variant}>
            <span>
              {t(label)}{' '}
              {formatNumber(
                statuses.filter((status) => status === value).length
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
