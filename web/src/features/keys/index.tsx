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
import { useId } from 'react'
import { useTranslation } from 'react-i18next'

import { SectionPageLayout } from '@/components/layout'

import { ApiKeysConnectionGuide } from './components/api-keys-connection-guide'
import { ApiKeysDialogs } from './components/api-keys-dialogs'
import { ApiKeysPrimaryButtons } from './components/api-keys-primary-buttons'
import { ApiKeysProvider } from './components/api-keys-provider'
import { ApiKeysTable } from './components/api-keys-table'

import '@/styles/keys-trial.css'

export function ApiKeys() {
  const { t } = useTranslation()
  const listHeadingId = useId()

  return (
    <ApiKeysProvider>
      <div className='keys-ui-trial flex min-h-0 flex-1 flex-col overflow-hidden'>
        <SectionPageLayout fixedContent stackActionsOnMobile>
          <SectionPageLayout.Title>{t('API Keys')}</SectionPageLayout.Title>
          <SectionPageLayout.Actions>
            <ApiKeysPrimaryButtons />
          </SectionPageLayout.Actions>
          <SectionPageLayout.Content>
            <div className='keys-workspace'>
              <p className='keys-page-description'>
                {t('Create API keys and set which models each key can access.')}
              </p>
              <ApiKeysConnectionGuide />
              <section
                className='keys-list-section'
                aria-labelledby={listHeadingId}
              >
                <h3 className='keys-list-heading' id={listHeadingId}>
                  {t('Manage API keys')}
                </h3>
                <div className='keys-list-content'>
                  <ApiKeysTable />
                </div>
              </section>
            </div>
          </SectionPageLayout.Content>
        </SectionPageLayout>
      </div>
      <ApiKeysDialogs />
    </ApiKeysProvider>
  )
}
