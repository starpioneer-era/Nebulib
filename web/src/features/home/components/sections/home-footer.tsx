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

import { Footer } from '@/components/layout/components/footer'
import { useCapabilityCatalog } from '@/features/pricing/capability-catalog'

export function HomeFooter() {
  const { t } = useTranslation()
  const categories = useCapabilityCatalog()
  const columns = [
    {
      title: t('Product'),
      links: [
        { text: t('Model marketplace'), href: '/pricing' },
        { text: t('Rankings'), href: '/rankings' },
        { text: t('Playground'), href: '/playground' },
      ],
    },
    {
      title: t('footer.columns.docs.title'),
      links: [
        { text: t('Quickstart'), href: '/', hash: 'get-connected' },
        { text: t('Docs'), href: '/docs' },
        { text: t('Connect an AI client'), href: '/docs', hash: 'clients' },
      ],
    },
    {
      title: t('Model capabilities'),
      links: categories.map((item) => ({
        text: item.label,
        href: '/pricing',
        search: { category: item.id },
      })),
    },
    {
      title: t('Account overview'),
      links: [
        { text: t('Console'), href: '/dashboard' },
        { text: t('Recharge'), href: '/wallet' },
        { text: t('Request logs'), href: '/usage-logs' },
      ],
    },
  ]

  return (
    <Footer
      id='home-footer'
      className='home-footer'
      columns={columns}
      showColumns
      description={t(
        'Connect to different models through one API. Manage keys, usage, and costs in one place.'
      )}
    />
  )
}
