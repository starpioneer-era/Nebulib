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
import { ArrowUpRight, BookOpen, Globe, KeyRound } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { LoadingState } from '@/components/loading-state'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { getGatewayBaseUrl } from '@/features/home/lib/gateway-address'
import { useMediaQuery } from '@/hooks/use-media-query'
import { useStatus } from '@/hooks/use-status'

export function ApiKeysConnectionGuide() {
  const { t } = useTranslation()
  const { status, loading } = useStatus()
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const [expandedByUser, setExpandedByUser] = useState<boolean | null>(null)
  const expanded = expandedByUser ?? isDesktop
  const baseUrl = loading
    ? ''
    : getGatewayBaseUrl(status?.server_address, window.location.origin)

  return (
    <Accordion
      className='keys-connection-guide'
      value={expanded ? ['quickstart'] : []}
      onValueChange={(value) => setExpandedByUser(value.includes('quickstart'))}
    >
      <AccordionItem value='quickstart'>
        <AccordionTrigger className='items-center gap-3 px-4 py-3'>
          <span className='flex items-center gap-2'>
            <BookOpen className='text-primary size-4' aria-hidden='true' />
            {t('Quickstart')}
          </span>
        </AccordionTrigger>
        <AccordionContent>
          <ol className='keys-guide-grid'>
            <li className='keys-guide-step'>
              <span className='keys-guide-icon' aria-hidden='true'>
                <KeyRound size={16} />
              </span>
              <h3>{t('Create API Key')}</h3>
              <p>{t('Name the key and choose its access limits.')}</p>
            </li>
            <li className='keys-guide-step'>
              <span className='keys-guide-icon' aria-hidden='true'>
                <Globe size={16} />
              </span>
              <h3>{t('API base URL')}</h3>
              <p>{t("Use this address in your app's Base URL field.")}</p>
              {loading ? (
                <div role='status' aria-live='polite'>
                  <LoadingState inline size='sm' message={t('Loading...')} />
                </div>
              ) : (
                <div className='keys-guide-address'>
                  <code className='min-w-0 break-all'>{baseUrl}</code>
                  <CopyButton
                    value={baseUrl}
                    size='sm'
                    tooltip={t('Copy API base URL')}
                    aria-label={t('Copy API base URL')}
                  />
                </div>
              )}
            </li>
            <li className='keys-guide-step'>
              <span className='keys-guide-icon' aria-hidden='true'>
                <BookOpen size={16} />
              </span>
              <h3>{t('API setup')}</h3>
              <p>{t('Follow the setup guide to connect your application.')}</p>
              <Button
                variant='link'
                size='sm'
                className='h-auto justify-start px-0 whitespace-normal'
                render={<Link to='/docs' hash='api-setup' />}
              >
                {t('Read the docs')}
                <ArrowUpRight data-icon='inline-end' aria-hidden='true' />
              </Button>
            </li>
          </ol>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
