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
import { ArrowUpRight, Boxes, Info, KeyRound, Wallet } from 'lucide-react'
import { lazy, Suspense } from 'react'
import { useTranslation } from 'react-i18next'

import { ApiBaseAddress } from '@/components/api-base-address'
import { CopyButton } from '@/components/copy-button'
import { LoadingState } from '@/components/loading-state'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'

const ModelSetupGuide = lazy(() => import('./model-setup-guide'))

export type DocsTopicId =
  | 'quickstart'
  | 'api-setup'
  | 'clients'
  | 'billing'
  | 'troubleshooting'

type DocsTopicContentProps = {
  topicId: DocsTopicId
  baseUrl: string
  model?: string
}

export function DocsTopicContent(props: DocsTopicContentProps) {
  const { t } = useTranslation()
  if (props.topicId === 'quickstart') {
    const steps = [
      {
        title: t('Choose your model'),
        icon: Boxes,
        description: t(
          'Check model availability and pricing before you start.'
        ),
        action: t('View models and pricing'),
        to: '/pricing' as const,
      },
      {
        title: t('Check your balance'),
        icon: Wallet,
        description: t(
          'Review the model price and make sure your balance covers the request.'
        ),
        action: t('Open wallet'),
        to: '/wallet' as const,
      },
      {
        title: t('Create your API key'),
        icon: KeyRound,
        description: t('Generate a key in the console and keep it private.'),
        action: t('Manage API keys'),
        to: '/keys' as const,
      },
    ]
    return (
      <>
        <ol className='docs-steps'>
          {steps.map((step, index) => (
            <li key={step.to}>
              <span className='docs-step-number' aria-hidden='true'>
                <step.icon className='guide-step-mark' size={21} />
                {index + 1}
              </span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
                <Link className='docs-text-link' to={step.to}>
                  {step.action}
                  <ArrowUpRight size={14} aria-hidden='true' />
                </Link>
              </div>
            </li>
          ))}
        </ol>
        <div className='mt-5'>
          <ApiBaseAddress baseUrl={props.baseUrl} />
        </div>
        <nav aria-label={t('Next steps')} className='mt-8 space-y-3'>
          <h3 className='text-base font-semibold'>{t('Next steps')}</h3>
          <div className='grid gap-3 lg:grid-cols-3'>
            {[
              { id: 'api-setup', title: t('Send your first API request') },
              { id: 'billing', title: t('Billing guide') },
              { id: 'troubleshooting', title: t('Troubleshooting') },
            ].map((topic) => (
              <Button
                key={topic.id}
                role='link'
                variant='outline'
                className='h-auto min-h-11 min-w-0 justify-between gap-3 px-4 py-3 text-left whitespace-normal'
                render={
                  <Link
                    to='/docs'
                    search={{ model: props.model }}
                    hash={topic.id}
                    resetScroll={false}
                    hashScrollIntoView={{ block: 'start' }}
                  />
                }
              >
                <span className='min-w-0 break-words'>{topic.title}</span>
                <ArrowUpRight size={16} aria-hidden='true' />
              </Button>
            ))}
          </div>
        </nav>
      </>
    )
  }

  if (props.topicId === 'api-setup' && props.model) {
    return (
      <Suspense fallback={<LoadingState />}>
        <ModelSetupGuide model={props.model} baseUrl={props.baseUrl} />
      </Suspense>
    )
  }

  if (props.topicId === 'api-setup') {
    const requestUrl = `${props.baseUrl}/chat/completions`
    const shellUrl = `'${requestUrl.replaceAll("'", "'\\''")}'`
    const example = String.raw`curl ${shellUrl} \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "YOUR_MODEL",
    "messages": [{"role": "user", "content": "Hello!"}]
  }'`
    return (
      <>
        <div className='docs-address-box'>
          <div>
            <span>{t('API base URL')}</span>
            <CopyButton
              value={props.baseUrl}
              aria-label={t('Copy API base URL')}
            />
          </div>
          <code>{props.baseUrl}</code>
        </div>
        <dl className='docs-field-list'>
          <div>
            <dt>{t('API Key')}</dt>
            <dd>
              <code>YOUR_API_KEY</code>
              <p>{t('Generate a key in the console and keep it private.')}</p>
            </dd>
          </div>
          <div>
            <dt>{t('Model name')}</dt>
            <dd>
              <code>YOUR_MODEL</code>
              <p>{t('Use the exact model name shown in the catalog.')}</p>
            </dd>
          </div>
        </dl>
        <div className='docs-code-block'>
          <div className='docs-code-header'>
            <span>cURL</span>
            <CopyButton
              value={example}
              aria-label={t('Copy request example')}
            />
          </div>
          <pre tabIndex={0} aria-label={t('API request example')}>
            <code>{example}</code>
          </pre>
        </div>
        <p className='docs-note'>
          {t(
            'Replace YOUR_API_KEY and YOUR_MODEL before running. Run code on your server and keep the key private.'
          )}
        </p>
      </>
    )
  }

  if (props.topicId === 'clients') {
    return (
      <>
        <div className='docs-callout'>
          <Info size={18} aria-hidden='true' />
          <div>
            <h3>{t('Third-party applications')}</h3>
            <p>
              {t(
                'Applications such as Cherry Studio are made by other teams. This platform provides the model API they can connect to.'
              )}
            </p>
          </div>
        </div>
        <p>
          {t(
            'Choose a compatible provider format in the app, then enter the API address, your key, and the model name.'
          )}
        </p>
        <ul className='docs-client-fields'>
          <li>{t('API base URL')}</li>
          <li>{t('API Key')}</li>
          <li>{t('Model name')}</li>
        </ul>
        <p className='docs-note'>
          {t(
            'Available features depend on both the client and the selected model.'
          )}
        </p>
      </>
    )
  }

  if (props.topicId === 'billing') {
    return (
      <>
        <p>
          {t(
            'Text models may charge separately for input and output. Other models may use different billing units. Check the catalog for the selected model.'
          )}
        </p>
        <p>
          {t(
            'The wallet shows the payment options enabled for your account. Review the amount, currency, and any fees before confirming payment.'
          )}
        </p>
        <div className='docs-callout'>
          <Info size={18} aria-hidden='true' />
          <p>
            {t(
              'API credits are separate from subscriptions to consumer AI apps.'
            )}
          </p>
        </div>
        <div className='docs-related-links'>
          <Link className='docs-text-link' to='/pricing'>
            {t('Models & pricing')}
            <ArrowUpRight size={14} aria-hidden='true' />
          </Link>
          <Link className='docs-text-link' to='/wallet'>
            {t('Open wallet')}
            <ArrowUpRight size={14} aria-hidden='true' />
          </Link>
          <Link className='docs-text-link' to='/usage-logs'>
            {t('View usage logs')}
            <ArrowUpRight size={14} aria-hidden='true' />
          </Link>
        </div>
      </>
    )
  }

  const issues = [
    {
      id: 'credentials',
      title: t('Invalid key or model'),
      description: t(
        'Check that the key belongs to this site and that the model is available to your account. Do not share your key when asking for help.'
      ),
    },
    {
      id: 'limits',
      title: t('Rate limit or insufficient balance'),
      description: t(
        'Check the returned error message, account balance, and model limits before retrying.'
      ),
    },
    {
      id: 'timeout',
      title: t('Connection timeout'),
      description: t(
        'A timeout may involve the site, network, or upstream provider. Check service availability and try again later.'
      ),
    },
  ]
  return (
    <Accordion className='docs-faq'>
      {issues.map((issue) => (
        <AccordionItem key={issue.id} value={issue.id}>
          <AccordionTrigger>{issue.title}</AccordionTrigger>
          <AccordionContent>
            <p>{issue.description}</p>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
