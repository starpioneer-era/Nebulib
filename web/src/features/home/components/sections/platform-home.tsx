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
import Anthropic from '@lobehub/icons/es/Anthropic/components/Mono'
import Gemini from '@lobehub/icons/es/Gemini/components/Mono'
import OpenAI from '@lobehub/icons/es/OpenAI/components/Mono'
import { Link } from '@tanstack/react-router'
import {
  ArrowRight,
  ArrowUpRight,
  ChartNoAxesColumn,
  CodeXml,
  GitBranch,
  ScrollText,
} from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsContent, TabsTrigger } from '@/components/ui/tabs'
import {
  useCapabilityCatalog,
  type Category,
} from '@/features/pricing/capability-catalog'
import { usePricingData } from '@/features/pricing/hooks/use-pricing-data'
import { useStatus } from '@/hooks/use-status'
import { getLobeIcon } from '@/lib/lobe-icon'
import { getModuleAccessFromStatus } from '@/lib/nav-modules'
import { useSystemConfigStore } from '@/stores/system-config-store'

import { Spectrum } from './brand-art'
import { RatePreview } from './platform-costs'
import {
  ModelDirectory,
  CreativeGallery,
  GatewayTools,
} from './platform-sections'
import { SignalHero } from './signal-hero'
import { MediaPreview } from './studio-home'

function PlatformCatalog({
  isAuthenticated,
  hero,
  signal,
}: {
  signal: boolean
  isAuthenticated: boolean
  hero?: ReactNode
}) {
  const { t } = useTranslation()
  const { status, loading, error } = useStatus()
  const access = getModuleAccessFromStatus(status, 'pricing')
  const allowed =
    status !== null &&
    !loading &&
    !error &&
    access.enabled &&
    (!access.requireAuth || isAuthenticated)
  const catalog = usePricingData(allowed)
  // Never show cached members-only listings after sign-out.
  const visibleModels = allowed && !catalog.error ? catalog.models : []
  const vendorIds = new Set(visibleModels.map((model) => model.vendor_id))
  const providers = catalog.vendors
    .filter((vendor) => vendorIds.has(vendor.id) && vendor.name.trim())
    .slice(0, 5)
  const providerRow = (
    <div className='platform-providers'>
      <span>{providers.length ? t('Model providers') : t('API formats')}</span>
      <div>
        {providers.length ? (
          providers.map((provider) => (
            <strong key={provider.id}>
              {provider.icon && getLobeIcon(provider.icon, 22)}
              {provider.name}
            </strong>
          ))
        ) : (
          <>
            <strong>
              <OpenAI aria-hidden='true' />
              Chat Completions
            </strong>
            <strong>
              <Anthropic aria-hidden='true' />
              Messages
            </strong>
            <strong>
              <Gemini aria-hidden='true' />
              Gemini
            </strong>
          </>
        )}
      </div>
    </div>
  )
  if (!hero) return providerRow
  return (
    <>
      <div className='platform-opening'>
        {signal ? (
          <SignalHero isAuthenticated={isAuthenticated} />
        ) : (
          <>
            {hero}
            {providerRow}
          </>
        )}
      </div>
      <ModelDirectory models={visibleModels}>
        <RatePreview
          models={visibleModels}
          rankedNames={catalog.modelOrder?.requests}
          priceRate={catalog.priceRate}
          usdExchangeRate={catalog.usdExchangeRate}
        />
      </ModelDirectory>
    </>
  )
}

function PlatformFeatures() {
  const { t } = useTranslation()
  const features = [
    {
      icon: CodeXml,
      title: t('Unified API'),
      body: t('Reuse the same request format when you switch models.'),
      to: '/docs',
      hash: 'api-setup',
    },
    {
      icon: GitBranch,
      title: t('Multi-channel routing'),
      body: t('Route requests across providers and set fallback priorities.'),
      to: '/docs',
      search: { doc: 'guide/console/channel-management' },
    },
    {
      icon: ChartNoAxesColumn,
      title: t('Usage and cost tracking'),
      body: t('Compare rates for input, output and other billing units.'),
      to: '/pricing',
    },
    {
      icon: ScrollText,
      title: t('Request logs'),
      body: t('Trace errors and check the cost of individual requests.'),
      to: '/usage-logs',
    },
  ] as const
  return (
    <section
      className='platform-features'
      aria-labelledby='platform-features-title'
    >
      <h2 id='platform-features-title'>
        {t('One place to manage your AI traffic')}
      </h2>
      <div>
        {features.map((feature) => (
          <Link
            key={feature.title}
            to={feature.to}
            hash={'hash' in feature ? feature.hash : undefined}
            search={'search' in feature ? feature.search : undefined}
          >
            <feature.icon aria-hidden='true' />
            <ArrowUpRight aria-hidden='true' />
            <h3>{feature.title}</h3>
            <p>{feature.body}</p>
          </Link>
        ))}
      </div>
    </section>
  )
}

export function PlatformHome({
  isAuthenticated,
  children,
  switcher = false,
  signal = false,
}: {
  signal?: boolean
  switcher?: boolean
  isAuthenticated: boolean
  children: ReactNode
}) {
  const { t } = useTranslation()
  const { logo, systemName } = useSystemConfigStore((state) => state.config)
  const categories = useCapabilityCatalog()
  const [active, setActive] = useState<Category>('text')
  const labels = {
    text: [t('Text generation'), t('Text models and pricing')],
    images: [t('Image generation'), t('Image models and pricing')],
    audio: [t('Audio processing'), t('Audio models and pricing')],
    video: [t('Video generation'), t('Video models and pricing')],
  }
  const hero = (
    <section className='business-hero' aria-labelledby='home-title'>
      <Spectrum />
      <header>
        <div className='platform-brand'>
          <img src={logo} alt='' width='72' height='72' />
          <strong>{systemName}</strong>
          <span>{t('AI gateway')}</span>
        </div>
        <h1 id='home-title'>
          {t('One API.')} <span>{t('Many AI models.')}</span>
        </h1>
        <p className='business-description'>
          {t(
            'Switch models with one integration. Manage API keys, usage and costs in one place.'
          )}
        </p>
        <div className='business-actions'>
          <Button
            role='link'
            render={<Link to={isAuthenticated ? '/keys' : '/sign-up'} />}
          >
            {t('Get an API key')}
            <ArrowRight />
          </Button>
          <Button role='link' variant='outline' render={<Link to='/pricing' />}>
            {t('Models & pricing')}
          </Button>
        </div>
      </header>
      <div className='platform-demo'>
        {!switcher
          ? children
          : categories.map(({ id }) => (
              <TabsContent
                key={id}
                value={id}
                keepMounted={id === 'text'}
                className='studio-page'
              >
                {id === 'text' ? (
                  children
                ) : (
                  <MediaPreview mode={id} technical />
                )}
              </TabsContent>
            ))}
      </div>
    </section>
  )
  return (
    <div className='business-intro business-product business-brand studio-home platform-home'>
      {switcher && (
        <Tabs
          value={active}
          onValueChange={(value) => {
            const category = categories.find((item) => item.id === value)
            if (category) setActive(category.id)
          }}
          className='platform-showcase'
        >
          {hero}
          <div id='marketplace' className='platform-switch'>
            <TabsList variant='line' aria-label={t('Explore a sample')}>
              {categories.map(({ id, icon: Icon }) => (
                <TabsTrigger key={id} value={id}>
                  <Icon aria-hidden='true' />
                  {labels[id][0]}
                </TabsTrigger>
              ))}
            </TabsList>
            <Link to='/pricing' search={{ category: active }}>
              {labels[active][1]}
              <ArrowUpRight aria-hidden='true' />
            </Link>
          </div>
        </Tabs>
      )}
      <PlatformCatalog
        signal={signal}
        isAuthenticated={isAuthenticated}
        hero={switcher ? undefined : hero}
      />
      {switcher ? (
        <PlatformFeatures />
      ) : (
        <>
          <CreativeGallery />
          <GatewayTools />
        </>
      )}
    </div>
  )
}
