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
import { BookOpen, Boxes, Images } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { HomeReturnLink } from '@/components/layout/components/home-return-link'
import { Skeleton } from '@/components/ui/skeleton'
import { useSystemConfig } from '@/hooks/use-system-config'

import '@/styles/auth-entry.css'

type AuthLayoutProps = {
  children: React.ReactNode
}

export function AuthLayout({ children }: AuthLayoutProps) {
  const { t } = useTranslation()
  const { systemName, logo, loading } = useSystemConfig()

  return (
    <div className='access-page grid min-h-svh grid-rows-[auto_1fr]'>
      <header className='flex items-center justify-between gap-4 px-4 pt-4 sm:px-8'>
        <Link to='/' className='flex min-w-0 items-center gap-2'>
          <div className='relative h-8 w-8 shrink-0'>
            {loading ? (
              <Skeleton className='absolute inset-0 rounded-full' />
            ) : (
              <img
                src={logo}
                alt={t('Logo')}
                className='h-8 w-8 rounded-full object-cover'
              />
            )}
          </div>
          {loading ? (
            <Skeleton className='h-6 w-24' />
          ) : (
            <h1 className='truncate text-xl font-medium'>{systemName}</h1>
          )}
        </Link>
        <HomeReturnLink />
      </header>
      <div className='access-layout container flex items-center'>
        <div className='access-visual' aria-hidden='true'>
          <p>
            {t('One API.')} <span>{t('Multiple AI models.')}</span>
          </p>
        </div>
        <div className='access-form mx-auto flex w-full flex-col justify-center space-y-2 px-4 py-8 sm:w-[480px] sm:p-8'>
          {children}
          <nav className='access-resources' aria-label={t('Resources')}>
            <Link to='/pricing'>
              <Boxes aria-hidden='true' />
              {t('Model marketplace')}
            </Link>
            <Link to='/docs' hash='quickstart'>
              <BookOpen aria-hidden='true' />
              {t('Quickstart')}
            </Link>
            <Link to='/examples'>
              <Images aria-hidden='true' />
              {t('Creative examples')}
            </Link>
          </nav>
        </div>
      </div>
    </div>
  )
}
