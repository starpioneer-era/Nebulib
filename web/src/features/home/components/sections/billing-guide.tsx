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
import {
  ArrowUpRight,
  BookOpen,
  CreditCard,
  FileText,
  ReceiptText,
  ShieldCheck,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { useStatus } from '@/hooks/use-status'

export function BillingGuide() {
  const { t } = useTranslation()
  const { status } = useStatus()
  const docsUrl =
    (status?.docs_link as string | undefined) || 'https://docs.newapi.pro'
  const cards = [
    {
      icon: ReceiptText,
      title: t('Model rates'),
      description: t(
        'Text models may charge separately for input and output. Other models may use different billing units. Check the catalog for the selected model.'
      ),
      to: '/pricing' as const,
      action: t('Models & pricing'),
    },
    {
      icon: CreditCard,
      title: t('Payment options'),
      description: t(
        'The wallet shows the payment options enabled for your account. Review the amount, currency, and any fees before confirming payment.'
      ),
      to: '/wallet' as const,
      action: t('Open wallet'),
    },
    {
      icon: FileText,
      title: t('Request logs'),
      description: t(
        'Review model requests and their costs in your usage logs, and check your remaining balance in the wallet.'
      ),
      to: '/usage-logs' as const,
      action: t('View usage logs'),
    },
  ]
  return (
    <section
      id='billing'
      className='landing-section billing-guide-section'
      aria-labelledby='billing-title'
    >
      <div className='landing-shell'>
        <div className='section-heading'>
          <div>
            <p className='section-kicker'>{t('Billing guide')}</p>
            <h2 id='billing-title'>
              {t('View model prices and understand usage costs')}
            </h2>
          </div>
          <p className='section-intro'>
            {t(
              'Your balance pays for model requests made through this platform. Check the model rate, billing unit, and payment total before spending.'
            )}
          </p>
        </div>
        <div className='billing-grid'>
          {cards.map((card) => (
            <article className='billing-card' key={card.to}>
              <card.icon className='control-icon' aria-hidden='true' />
              <h3>{card.title}</h3>
              <p>{card.description}</p>
              <Link className='guide-link' to={card.to}>
                {card.action}
                <ArrowUpRight aria-hidden='true' />
              </Link>
            </article>
          ))}
        </div>
        <p className='billing-caption'>
          {t(
            'API credits are separate from subscriptions to consumer AI apps.'
          )}
        </p>
        <div
          id='help'
          className='service-info'
          aria-label={t('Help & policies')}
        >
          <article>
            <BookOpen aria-hidden='true' />
            <div>
              <h3>{t('Help with integration')}</h3>
              <p>
                {t(
                  'Use the API documentation for request formats and error codes. Check your API key, model name, and balance when a request fails.'
                )}
              </p>
              <Button
                variant='outline'
                className='service-policy-link'
                render={
                  docsUrl.startsWith('http') ? (
                    <a
                      href={docsUrl}
                      target='_blank'
                      rel='noopener noreferrer'
                    />
                  ) : (
                    <Link to={docsUrl} />
                  )
                }
              >
                {t('API reference')}
                <ArrowUpRight aria-hidden='true' />
              </Button>
            </div>
          </article>
          <article>
            <ShieldCheck aria-hidden='true' />
            <div>
              <h3>{t('Service policies')}</h3>
              <p>
                {t(
                  'Review the site policies for how requests and account data are handled. Upstream model providers may have their own data policies.'
                )}
              </p>
              <div className='policy-links'>
                {status?.user_agreement_enabled && (
                  <Link className='guide-link' to='/user-agreement'>
                    {t('User Agreement')}
                    <ArrowUpRight aria-hidden='true' />
                  </Link>
                )}
                {status?.privacy_policy_enabled && (
                  <Link className='guide-link' to='/privacy-policy'>
                    {t('Privacy Policy')}
                    <ArrowUpRight aria-hidden='true' />
                  </Link>
                )}
                {!status?.user_agreement_enabled &&
                  !status?.privacy_policy_enabled && (
                    <p className='policy-unavailable'>
                      {t(
                        'Service policy details have not been published on this site yet.'
                      )}
                    </p>
                  )}
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
