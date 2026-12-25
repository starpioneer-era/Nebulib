import { Link, useLocation } from '@tanstack/react-router'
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
import { ArrowRight, BookOpen } from 'lucide-react'
import { useCallback, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'

import { PublicLayout } from '@/components/layout'
import { RichContent } from '@/components/rich-content'
import { useSiteStyle } from '@/context/site-style-provider'
import { useTheme } from '@/context/theme-provider'
import { useMediaQuery } from '@/hooks/use-media-query'
import { isLikelyHtml } from '@/lib/content-format'
import { useAuthStore } from '@/stores/auth-store'

import { Hero, HowItWorks } from './components'
import { BusinessHome } from './components/sections/business-home'
import { HomeFAQ } from './components/sections/faq'
import { HomeFooter } from './components/sections/home-footer'
import { MarketplaceScene } from './components/sections/marketplace-scene'
import { AccountTools } from './components/sections/platform-sections'
import { SectionTrace } from './components/sections/section-trace'
import { SignalField } from './components/sections/signal-field'
import { useHomePageContent } from './hooks'
import { observeHomeScenes } from './lib/home-scenes'
import { attachSectionScroll } from './lib/section-scroll'

import '@/styles/home-trial.css'
import '@/styles/site-design.css'
import '@/styles/signal-scenes.css'

export function Home() {
  const { i18n, t } = useTranslation()
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const { style } = useSiteStyle()
  const searchStr = useLocation({ select: (location) => location.searchStr })
  const params = new URLSearchParams(searchStr)
  const defaultPlatform = !params.has('layout') && !params.has('view')
  const platform = defaultPlatform ? 'platform' : params.get('view')
  const business =
    style === 'professional' &&
    (defaultPlatform || params.get('layout') === 'business')
  const scenes = business && defaultPlatform
  const animate = useMediaQuery('(prefers-reduced-motion: no-preference)')
  const smoothWheel = useMediaQuery(
    'screen and (min-width: 761px) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
  )
  const { resolvedTheme } = useTheme()
  const { auth } = useAuthStore()
  const isAuthenticated = !!auth.user
  const { content, isLoaded, isUrl } = useHomePageContent()

  const syncIframePreferences = useCallback(() => {
    try {
      iframeRef.current?.contentWindow?.postMessage(
        { themeMode: resolvedTheme },
        '*'
      )
      iframeRef.current?.contentWindow?.postMessage(
        { lang: i18n.language },
        '*'
      )
    } catch {
      // Cross-origin frames may reject access while navigating.
    }
  }, [i18n.language, resolvedTheme])

  useEffect(() => {
    if (isUrl) {
      syncIframePreferences()
    }
  }, [isUrl, syncIframePreferences])

  if (!isLoaded) {
    return (
      <PublicLayout showMainContainer={false}>
        <main className='flex min-h-screen items-center justify-center'>
          <div className='text-muted-foreground'>{t('Loading...')}</div>
        </main>
      </PublicLayout>
    )
  }

  if (content) {
    if (isUrl) {
      return (
        <PublicLayout showMainContainer={false}>
          {/*
            allow-top-navigation-by-user-activation: the custom home page URL is
            admin-configured (trusted); this lets its target="_top" nav/menu links
            navigate the top-level window on user click. The default sandbox blocks
            this on desktop, while some mobile browsers allow it via allow-popups,
            causing inconsistent behavior. This token only permits user-activated
            top-level navigation and does NOT grant same-origin access.
          */}
          <iframe
            ref={iframeRef}
            src={content}
            className='h-screen w-full border-none'
            title={t('Custom Home Page')}
            sandbox='allow-forms allow-popups allow-popups-to-escape-sandbox allow-scripts allow-top-navigation-by-user-activation'
            onLoad={syncIframePreferences}
          />
        </PublicLayout>
      )
    }

    const contentIsHtml = isLikelyHtml(content)

    if (contentIsHtml) {
      return (
        <PublicLayout showMainContainer={false}>
          <RichContent
            mode='html'
            htmlVariant='isolated'
            content={content}
            className='custom-home-content'
          />
        </PublicLayout>
      )
    }

    return (
      <PublicLayout>
        <div className='mx-auto max-w-6xl px-4 py-8'>
          <RichContent
            mode='markdown'
            content={content}
            className='custom-home-content'
          />
        </div>
      </PublicLayout>
    )
  }

  return (
    <div className='site-design-surface home-ui-trial home-premium'>
      <PublicLayout showMainContainer={false}>
        <div
          ref={
            business && platform === 'platform' && smoothWheel
              ? attachSectionScroll
              : undefined
          }
          className={business ? 'business-home' : 'home-continuous-scene'}
        >
          <main
            lang={scenes ? i18n.resolvedLanguage || i18n.language : undefined}
            ref={scenes && animate ? observeHomeScenes : undefined}
            className={scenes ? 'signal-home' : undefined}
          >
            {business ? (
              <BusinessHome
                defaultPlatform={defaultPlatform}
                isAuthenticated={isAuthenticated}
              />
            ) : (
              <>
                <Hero isAuthenticated={isAuthenticated} />
                <SectionTrace section='marketplace' />
                <MarketplaceScene />
                <SectionTrace section='integration' />
              </>
            )}
            <HowItWorks
              platform={
                business && (platform === 'platform' || platform === 'switch')
              }
            />
            {business && platform === 'platform' && (
              <>
                <AccountTools />
                <HomeFAQ>
                  <Link className='platform-inline' to='/docs'>
                    <BookOpen aria-hidden='true' />
                    {t('Read the docs')}
                  </Link>
                  <Link
                    className='platform-inline'
                    to='/docs'
                    hash='troubleshooting'
                  >
                    {t('Troubleshooting')}
                    <ArrowRight aria-hidden='true' />
                  </Link>
                </HomeFAQ>
              </>
            )}
            {scenes && <SignalField kind='horizon' />}
          </main>
          {!business && <SectionTrace section='footer' />}
          <HomeFooter />
        </div>
      </PublicLayout>
    </div>
  )
}
