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
import { Activity, ArrowUpRight, KeyRound, Route } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export function Features() {
  const { t } = useTranslation()
  return (
    <section
      className='landing-section control-section'
      aria-labelledby='control-title'
    >
      <div className='landing-shell'>
        <div className='section-heading'>
          <div>
            <p className='section-kicker'>02 / {t('Core Features')}</p>
            <h2 id='control-title'>{t('Manage model access and usage')}</h2>
          </div>
        </div>
        <div className='control-grid'>
          <article className='control-card control-route'>
            <Route className='control-icon' aria-hidden='true' />
            <h3>{t('Channels and request routing')}</h3>
            <p>
              {t(
                'Configure providers and channels, and control how model requests are routed.'
              )}
            </p>
            <div className='mini-route' aria-hidden='true'>
              <span>API</span>
              <i />
              <strong>New API</strong>
              <i />
              <ArrowUpRight />
            </div>
          </article>
          <article className='control-card'>
            <KeyRound className='control-icon' aria-hidden='true' />
            <h3>{t('API keys and permissions')}</h3>
            <p>
              {t('Create API keys and set which models each key can access.')}
            </p>
            <div className='key-visual' aria-hidden='true'>
              <span>sk-••••••••••••</span>
              <KeyRound />
            </div>
          </article>
          <article className='control-card'>
            <Activity className='control-icon' aria-hidden='true' />
            <h3>{t('Usage and cost records')}</h3>
            <p>
              {t(
                'Review usage, request logs, and account balance in your console.'
              )}
            </p>
            <div className='usage-visual' aria-hidden='true'>
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
