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
import { ArrowUpRight, Terminal } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useSiteStyle } from '@/context/site-style-provider'
import { useStatus } from '@/hooks/use-status'

import { getGatewayBaseUrl } from '../../lib/gateway-address'
import { IntegrationStage } from './integration-stage'

export function HowItWorks({ platform = false }: { platform?: boolean }) {
  const { t } = useTranslation()
  const { style } = useSiteStyle()
  const { status } = useStatus()
  const baseUrl = getGatewayBaseUrl(
    status?.server_address,
    window.location.origin
  )
  const requestUrl = `${baseUrl}/chat/completions`
  const shellUrl = `'${requestUrl.replaceAll("'", "'\\''")}'`
  const examples = [
    {
      id: 'curl',
      label: 'cURL',
      code: String.raw`curl ${shellUrl} \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "YOUR_MODEL",
    "messages": [
      { "role": "user", "content": "Hello!" }
    ]
  }'`,
    },
    {
      id: 'python',
      label: 'Python',
      code: `import json
import urllib.request

request = urllib.request.Request(
    ${JSON.stringify(requestUrl)},
    headers={
        "Authorization": "Bearer YOUR_API_KEY",
        "Content-Type": "application/json",
    },
    data=json.dumps({
        "model": "YOUR_MODEL",
        "messages": [{"role": "user", "content": "Hello!"}],
    }).encode("utf-8"),
)
with urllib.request.urlopen(request) as response:
    print(json.load(response))`,
    },
    {
      id: 'javascript',
      label: 'JavaScript',
      code: `const response = await fetch(
  ${JSON.stringify(requestUrl)},
  {
    method: "POST",
    headers: {
      Authorization: "Bearer YOUR_API_KEY",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "YOUR_MODEL",
      messages: [{ role: "user", content: "Hello!" }],
    }),
  },
);
console.log(await response.json());`,
    },
  ]
  const steps = [
    {
      number: '01',
      title: t('Choose your model'),
      description: t('Check model availability and pricing before you start.'),
      to: '/pricing' as const,
      action: t('Models & pricing'),
    },
    {
      number: '02',
      title: t('Check your balance'),
      description: t(
        'Review the model price and make sure your balance covers the request.'
      ),
      to: '/wallet' as const,
      action: t('Open wallet'),
    },
    {
      number: '03',
      title: t('Create your API key'),
      description: t('Generate a key in the console and keep it private.'),
      to: '/keys' as const,
      action: t('Manage API keys'),
    },
  ]

  const preparation = (
    <ol className='integration-steps'>
      {steps.map((step) => (
        <li key={step.number}>
          <span className='step-number'>{step.number}</span>
          <div>
            <h3>{step.title}</h3>
            <p>{step.description}</p>
            <Link className='guide-link' to={step.to}>
              {step.action}
              <ArrowUpRight aria-hidden='true' />
            </Link>
          </div>
        </li>
      ))}
    </ol>
  )

  const gatewayAddress = (
    <>
      <div className='base-url-label'>
        <span>{t('API base URL')}</span>
        <CopyButton value={baseUrl} aria-label={t('Copy API base URL')} />
      </div>
      <code className='client-base-url'>{baseUrl}</code>
    </>
  )

  const requestWindow = (
    <div className='request-window'>
      <div className='request-window-top'>
        <Terminal size={16} aria-hidden='true' />
        <span className='mono-label'>{t('Request template')}</span>
      </div>
      <Tabs defaultValue='curl' className='request-examples'>
        <TabsList
          className='request-tabs'
          aria-label={t('API example language')}
        >
          {examples.map((example) => (
            <TabsTrigger key={example.id} value={example.id}>
              {example.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {examples.map((example) => (
          <TabsContent key={example.id} value={example.id}>
            <div className='request-code-label'>
              <span>{example.label}</span>
              <CopyButton
                value={example.code}
                aria-label={t('Copy to clipboard')}
              />
            </div>
            <pre tabIndex={0} aria-label={t('Request template')}>
              <code>{example.code}</code>
            </pre>
          </TabsContent>
        ))}
      </Tabs>
      <p className='request-note'>
        {t(
          'Replace YOUR_API_KEY and YOUR_MODEL before running. Run code on your server and keep the key private.'
        )}
      </p>
    </div>
  )

  return (
    <section
      id='get-connected'
      tabIndex={-1}
      className='landing-section integration-section'
      aria-labelledby='integration-title'
    >
      <div className='landing-shell'>
        <div className='section-heading'>
          <div>
            <p className='section-kicker'>{t('Quickstart')}</p>
            <h2 id='integration-title'>
              {t('Start with your first API request')}
            </h2>
          </div>
          <p className='section-intro'>
            {style === 'professional'
              ? t(
                  'Choose a model, create an API key, and connect your application with the code example.'
                )
              : t(
                  'Choose a model, check your balance, and create a key. Then use the API example or configure a compatible client.'
                )}
          </p>
          {style === 'professional' && (
            <svg
              className='integration-request-art'
              viewBox='0 0 400 116'
              aria-hidden='true'
              focusable='false'
            >
              <g
                fill='none'
                stroke='currentColor'
                strokeWidth='1.3'
                strokeLinejoin='round'
              >
                <g opacity='.64'>
                  <path d='M10 43h57l19 16h43l21 10h25 M35 31h48l20 16h34l23 11h18 M5 58h44l22 19h65l22 10h28' />
                  <path d='M222 63h29l25-20h63l31-26h24 M231 74h30l25-19h58l29-25h12 M220 87h46l25-18h69' />
                </g>
                <g className='circuit-packets' strokeLinecap='round'>
                  <path pathLength='100' d='M10 43h57l19 16h43l21 10h25' />
                  <path pathLength='100' d='M222 63h29l25-20h63l31-26h24' />
                  <path pathLength='100' d='M5 58h44l22 19h65l22 10h28' />
                  <path pathLength='100' d='M220 87h46l25-18h69' />
                </g>
                <g fill='var(--circuit-ink, #5485b4)' fillOpacity='.09'>
                  <path d='m148 65 47-24 48 24v10l-48 24-47-24z' />
                  <path d='m148 65 47 24 48-24m-48 24v10' />
                  <path d='m153 54 42-21 42 21v7l-42 21-42-21z' />
                  <path d='m153 54 42 21 42-21m-42 21v7' />
                </g>
                <path
                  d='m186 49-9 5 9 5m18-10 9 5-9 5m-6-11-7 12'
                  strokeWidth='2.4'
                />
                <g fill='currentColor' stroke='none'>
                  <circle cx='10' cy='43' r='2.5' />
                  <circle cx='35' cy='31' r='2' />
                  <circle cx='394' cy='17' r='2.5' />
                  <circle cx='360' cy='69' r='2' />
                </g>
              </g>
            </svg>
          )}
        </div>
        {style === 'professional' ? (
          <Tabs defaultValue='application' className='integration-journeys'>
            <IntegrationStage sidebar={platform ? preparation : undefined}>
              <div className='integration-workbench'>
                <TabsList
                  className='integration-journey-tabs'
                  aria-label={t('Choose how to get started')}
                >
                  <TabsTrigger value='application'>
                    {t('Connect your application')}
                  </TabsTrigger>
                  <TabsTrigger value='client'>
                    {t('Connect an AI client')}
                  </TabsTrigger>
                </TabsList>
                <TabsContent
                  value='application'
                  keepMounted
                  className='integration-journey-panel'
                >
                  {requestWindow}
                </TabsContent>
                <TabsContent
                  value='client'
                  className='integration-journey-panel'
                >
                  <div className='client-connection-guide'>
                    <header>
                      <h3>{t('Client setup')}</h3>
                      <p>
                        {t(
                          'For clients using the OpenAI-compatible protocol, enter the base URL below, your own API key, and a model from the catalog.'
                        )}
                      </p>
                    </header>
                    <div className='client-address-guide'>{gatewayAddress}</div>
                    <dl className='client-connection-fields'>
                      <div>
                        <dt>{t('API Key')}</dt>
                        <dd>
                          <code>YOUR_API_KEY</code>
                          <p>
                            {t(
                              'Generate a key in the console and keep it private.'
                            )}
                          </p>
                        </dd>
                      </div>
                      <div>
                        <dt>{t('Model name')}</dt>
                        <dd>
                          <code>YOUR_MODEL</code>
                          <p>
                            {t(
                              'Use the exact model name shown in the catalog.'
                            )}
                          </p>
                        </dd>
                      </div>
                    </dl>
                    <div className='client-connection-next'>
                      <p>
                        {t(
                          'Available features depend on both the client and the selected model.'
                        )}
                      </p>
                      <Button
                        variant='outline'
                        render={<Link to='/docs' hash='clients' />}
                      >
                        {t('View client setup')}
                        <ArrowUpRight aria-hidden='true' />
                      </Button>
                    </div>
                  </div>
                </TabsContent>
              </div>
            </IntegrationStage>
          </Tabs>
        ) : (
          <div className='integration-grid'>
            <div className='integration-preparation'>
              {preparation}
              <div className='client-setup'>
                <h3>{t('Connect an AI client')}</h3>
                <p>
                  {t(
                    'For clients using the OpenAI-compatible protocol, enter the base URL below, your own API key, and a model from the catalog.'
                  )}
                </p>
                {gatewayAddress}
              </div>
            </div>
            {requestWindow}
          </div>
        )}
      </div>
    </section>
  )
}
