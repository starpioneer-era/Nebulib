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
  Boxes,
  Code2,
  GitBranch,
  Zap,
  ReceiptText,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

export function IntegrationStage(props: {
  children: ReactNode
  sidebar?: ReactNode
}) {
  const { t } = useTranslation()
  const features = [
    {
      id: 'models',
      icon: Boxes,
      title: t('Choose your model'),
      hint: t('Compare models and prices'),
      to: '/pricing',
    },
    {
      id: 'protocols',
      icon: Code2,
      title: t('Multi-protocol Compatible'),
      hint: 'Chat · Responses · Messages',
      to: '/docs',
      hash: 'api-setup',
    },
    {
      id: 'routing',
      icon: GitBranch,
      title: t('Multi-channel routing'),
      hint: t('Configure upstream providers and routing.'),
      to: '/docs',
      search: { doc: 'guide/console/channel-management' },
    },
    {
      id: 'setup',
      icon: Zap,
      title: t('Quickstart'),
      hint: t('Start with your first API request'),
      to: '/docs',
      hash: 'quickstart',
    },
    {
      id: 'logs',
      icon: ReceiptText,
      title: t('Request tracing'),
      hint: t('Inspect requests, errors, and billing details'),
      to: '/usage-logs',
    },
  ] as const

  return (
    <div className='integration-stage'>
      {props.sidebar ?? (
        <nav
          className='integration-features'
          aria-label={t('Model API access')}
        >
          {features.map((feature) => (
            <Link
              key={feature.id}
              to={feature.to}
              hash={'hash' in feature ? feature.hash : undefined}
              search={'search' in feature ? feature.search : undefined}
              className={`integration-feature integration-feature-${feature.id}`}
            >
              <span className='integration-feature-icon'>
                <feature.icon aria-hidden='true' />
              </span>
              <span className='integration-feature-copy'>
                <strong>{feature.title}</strong>
                <span>{feature.hint.replace(/[。.]$/, '')}</span>
              </span>
              <ArrowUpRight
                className='integration-feature-arrow'
                aria-hidden='true'
              />
            </Link>
          ))}
        </nav>
      )}
      <div className='integration-stage-window'>{props.children}</div>
    </div>
  )
}
