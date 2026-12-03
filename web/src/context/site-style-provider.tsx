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
import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

import { readThemePreference, writeThemePreference } from '@/lib/theme-storage'

import { ThemeScope, useTheme } from './theme-provider'

type SiteStyle = 'professional' | 'cartoon' | 'console'
const STYLE_STORAGE_KEY = 'newapi:site-style:v1'
const SITE_STYLES = new Set<SiteStyle>(['professional', 'cartoon', 'console'])

type Palette = 'original' | 'lime' | 'gold'
const paletteKey = 'nebulib:palette'

function parsePalette(value: string | null): Palette | undefined {
  if (value === 'carbon') return 'lime'
  if (value === 'original' || value === 'lime' || value === 'gold') return value
}

function readPalette(): Palette {
  const requested = parsePalette(
    new URLSearchParams(window.location.search).get('palette')
  )
  if (requested) return requested
  try {
    return parsePalette(sessionStorage.getItem(paletteKey)) ?? 'original'
  } catch {
    return 'original'
  }
}

const SiteStyleContext = createContext<{
  palette: Palette
  setPalette: (palette: Palette) => void
  style: SiteStyle
  setStyle: (style: SiteStyle) => void
}>({
  style: 'professional',
  setStyle: () => {},
  palette: 'original',
  setPalette: () => {},
})

export function SiteStyleProvider(props: {
  children: ReactNode
  defaultStyle?: SiteStyle
}) {
  const [style, updateStyle] = useState<SiteStyle>(() => {
    // Production ignores preview preferences without overwriting the developer's saved choice.
    if (
      !import.meta.env.DEV ||
      parsePalette(new URLSearchParams(window.location.search).get('palette'))
    ) {
      return 'professional'
    }
    return readThemePreference(
      STYLE_STORAGE_KEY,
      SITE_STYLES,
      props.defaultStyle ?? 'professional'
    )
  })
  const [palette, updatePalette] = useState<Palette>(readPalette)
  const darkPalette = style === 'professional' && palette !== 'original'
  const setPalette = useCallback((next: Palette) => {
    updatePalette(next)
    const url = new URL(window.location.href)
    if (url.searchParams.has('palette')) {
      url.searchParams.set('palette', next)
      window.history.replaceState(window.history.state, '', url)
    }
  }, [])
  useLayoutEffect(() => {
    if (darkPalette) {
      document.documentElement.setAttribute('data-carbon', palette)
    } else document.documentElement.removeAttribute('data-carbon')
    try {
      sessionStorage.setItem(paletteKey, palette)
    } catch {
      // A private browser session may disable storage.
    }
    return () => document.documentElement.removeAttribute('data-carbon')
  }, [darkPalette, palette])
  const { resolvedTheme } = useTheme()

  useLayoutEffect(() => {
    const root = document.documentElement
    const previous = root.getAttribute('data-site-style')
    root.setAttribute('data-site-style', style)
    return () => {
      if (previous === null) root.removeAttribute('data-site-style')
      else root.setAttribute('data-site-style', previous)
    }
  }, [style])

  const setStyle = useCallback((nextStyle: SiteStyle) => {
    if (!import.meta.env.DEV) return
    writeThemePreference(STYLE_STORAGE_KEY, nextStyle)
    updateStyle(nextStyle)
  }, [])
  const value = useMemo(
    () => ({ style, setStyle, palette, setPalette }),
    [style, setStyle, palette, setPalette]
  )

  const professionalTheme = darkPalette ? 'dark' : 'light'
  return (
    <SiteStyleContext value={value}>
      <ThemeScope
        resolvedTheme={style === 'console' ? resolvedTheme : professionalTheme}
      >
        {props.children}
      </ThemeScope>
    </SiteStyleContext>
  )
}

export function SiteThemeScope(props: { children: ReactNode }) {
  const { style, palette } = useContext(SiteStyleContext)
  return (
    <ThemeScope
      resolvedTheme={
        style === 'console' ||
        (style === 'professional' && palette !== 'original')
          ? 'dark'
          : 'light'
      }
    >
      {props.children}
    </ThemeScope>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useSiteStyle = () => useContext(SiteStyleContext)
