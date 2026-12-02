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
import { ChartColumn, Code2, Monitor } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'

export function GetStarted() {
  const { t } = useTranslation()

  return (
    <section className='home-start-section' aria-labelledby='home-start-title'>
      <div className='landing-shell home-start-shell'>
        <h2 id='home-start-title'>{t('Choose how to get started')}</h2>
        <div className='home-start-grid'>
          <Card className='home-start-card'>
            <CardHeader className='home-start-header'>
              <Code2 className='home-start-icon' aria-hidden='true' />
              <h3>{t('Connect your application')}</h3>
            </CardHeader>
            <CardContent className='home-start-content'>
              <p>
                {t(
                  'Use the API examples to add models to your website, app, or service.'
                )}
              </p>
              <Button
                variant='link'
                className='home-start-action'
                render={<a href='#get-connected' />}
              >
                {t('View API examples')}
              </Button>
            </CardContent>
          </Card>
          <Card className='home-start-card'>
            <CardHeader className='home-start-header'>
              <Monitor className='home-start-icon' aria-hidden='true' />
              <h3>{t('Connect an AI client')}</h3>
            </CardHeader>
            <CardContent className='home-start-content'>
              <p>
                {t(
                  'Enter the API address, your API key, and a model name in a compatible client.'
                )}
              </p>
              <Button
                variant='link'
                className='home-start-action'
                render={<Link to='/docs' hash='clients' />}
              >
                {t('View client setup')}
              </Button>
            </CardContent>
          </Card>
          <Card className='home-start-card'>
            <CardHeader className='home-start-header'>
              <ChartColumn className='home-start-icon' aria-hidden='true' />
              <h3>{t('Manage usage and costs')}</h3>
            </CardHeader>
            <CardContent className='home-start-content'>
              <p>
                {t(
                  'Check your balance, model usage, and request history in the console.'
                )}
              </p>
              <Button
                variant='link'
                className='home-start-action'
                render={<Link to='/dashboard' />}
              >
                {t('Open console')}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}
