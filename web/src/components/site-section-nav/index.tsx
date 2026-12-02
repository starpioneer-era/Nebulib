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

import { NavLinkItem } from '@/components/layout/components/nav-link-item'
import { cn } from '@/lib/utils'

type SiteSectionNavProps = {
  active: 'home' | 'models' | 'wallet' | 'docs' | 'rankings'
  className?: string
}

export function SiteSectionNav(props: SiteSectionNavProps) {
  const { t } = useTranslation()
  const links = [
    { id: 'home', title: t('Home'), href: '/' },
    { id: 'models', title: t('Model marketplace'), href: '/pricing' },
    { id: 'wallet', title: t('Recharge'), href: '/wallet' },
    { id: 'docs', title: t('Docs'), href: '/docs' },
    ...(props.active === 'rankings'
      ? [{ id: 'rankings', title: t('Rankings'), href: '/rankings' }]
      : []),
  ]

  return (
    <nav
      className={cn('site-section-nav', props.className)}
      aria-label={t('Platform navigation')}
    >
      <span className='site-section-brand' aria-hidden='true'>
        New API
      </span>
      <div className='site-section-links'>
        {links.map((link) => (
          <NavLinkItem
            key={link.id}
            className='site-section-link'
            link={{ ...link, isActive: props.active === link.id }}
          />
        ))}
      </div>
    </nav>
  )
}
