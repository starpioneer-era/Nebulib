import { History, WalletCards } from 'lucide-react'
import { useTranslation } from 'react-i18next'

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
import { Button } from '@/components/ui/button'

export function WalletOverview({
  onOpenBilling,
}: {
  onOpenBilling?: () => void
}) {
  const { t } = useTranslation()
  const steps = [
    {
      title: t('Amount'),
      description: t('Check the model price before choosing an amount.'),
    },
    {
      title: t('Payment Method'),
      description: t('Use a payment method currently available on this site.'),
    },
    {
      title: t('Order History'),
      description: t('Review the payment status in your order history.'),
    },
  ]

  return (
    <section
      className='wallet-overview'
      aria-labelledby='wallet-overview-title'
    >
      <div className='wallet-overview-copy'>
        <p className='wallet-kicker'>
          <WalletCards aria-hidden='true' size={15} />
          {t('Wallet')}
        </p>
        <h1 id='wallet-overview-title'>{t('Wallet & credits')}</h1>
        <p className='wallet-overview-description'>
          {t(
            'Manage your balance, add funds, and review your payment history.'
          )}
        </p>
      </div>
      {onOpenBilling ? (
        <Button
          variant='outline'
          className='wallet-history-trigger'
          onClick={onOpenBilling}
        >
          <History />
          {t('Top-up history')}
        </Button>
      ) : (
        <div className='wallet-guide'>
          <p className='wallet-guide-title'>{t('Before you add funds')}</p>
          <ol>
            {steps.map((step, index) => (
              <li key={step.title}>
                <span className='wallet-guide-number' aria-hidden='true'>
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <h2>{step.title}</h2>
                  <p>{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  )
}
