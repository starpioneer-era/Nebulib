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
import { CherryStudio } from '@lobehub/icons'
import { ArrowUpRight, Ellipsis } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

export function SupportedApplications() {
  const { t } = useTranslation()

  return (
    <section className='supported-apps' aria-labelledby='supported-apps-title'>
      <div className='supported-apps-heading'>
        <h2 id='supported-apps-title'>{t('Supported Applications')}</h2>
        <a className='guide-link' href='#get-connected'>
          {t('Setup guide')}
          <ArrowUpRight aria-hidden='true' />
        </a>
      </div>
      <p>
        {t(
          "Configure this platform's API endpoint and key in clients such as Cherry Studio and CC Switch."
        )}
      </p>
      <ul className='supported-app-list'>
        <li>
          <a
            href='https://cherry-ai.com'
            target='_blank'
            rel='noopener noreferrer'
          >
            <span aria-hidden='true'>
              <CherryStudio.Color size={24} />
            </span>
            <span>Cherry Studio</span>
            <ArrowUpRight className='app-external-icon' aria-hidden='true' />
          </a>
        </li>
        <li>
          <a
            href='https://ccswitch.io'
            target='_blank'
            rel='noopener noreferrer'
          >
            <Avatar size='sm' aria-hidden='true'>
              <AvatarImage src='https://ccswitch.io/favicon.png' alt='' />
              <AvatarFallback>CC</AvatarFallback>
            </Avatar>
            <span>CC Switch</span>
            <ArrowUpRight className='app-external-icon' aria-hidden='true' />
          </a>
        </li>
        <li className='supported-app-more'>
          <Ellipsis size={20} aria-hidden='true' />
          <span>{t('More Apps')}</span>
        </li>
      </ul>
    </section>
  )
}
