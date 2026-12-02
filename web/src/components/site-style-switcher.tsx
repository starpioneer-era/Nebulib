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
import { BriefcaseBusiness, MoonStar, Palette, Smile } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useSiteStyle } from '@/context/site-style-provider'

export function SiteStyleSwitcher() {
  const { t } = useTranslation()
  const { style, setStyle } = useSiteStyle()
  if (!import.meta.env.DEV) return null
  const styleLabels = {
    professional: t('Professional'),
    cartoon: t('Cartoon'),
    console: t('Dark console'),
  }

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        render={
          <Button
            variant='outline'
            size='sm'
            className='site-style-switcher h-8 gap-1.5 px-2'
            aria-label={t('Visual style')}
          />
        }
      >
        <Palette className='size-4' aria-hidden='true' />
        <span>{styleLabels[style]}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' aria-label={t('Visual style')}>
        <DropdownMenuRadioGroup
          value={style}
          onValueChange={(value) => {
            if (
              value === 'professional' ||
              value === 'cartoon' ||
              value === 'console'
            ) {
              setStyle(value)
            }
          }}
        >
          <DropdownMenuRadioItem value='professional'>
            <BriefcaseBusiness className='size-4' aria-hidden='true' />
            {t('Professional')}
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value='cartoon'>
            <Smile className='size-4' aria-hidden='true' />
            {t('Cartoon')}
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value='console'>
            <MoonStar className='size-4' aria-hidden='true' />
            {t('Dark console')}
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
