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

const SiteStyleContext = createContext<{
  style: SiteStyle
  setStyle: (style: SiteStyle) => void
}>({ style: 'professional', setStyle: () => {} })

export function SiteStyleProvider(props: {
  children: ReactNode
  defaultStyle?: SiteStyle
}) {
  const [style, updateStyle] = useState<SiteStyle>(() => {
    // Production ignores preview preferences without overwriting the developer's saved choice.
    if (!import.meta.env.DEV) return 'professional'
    return readThemePreference(
      STYLE_STORAGE_KEY,
      SITE_STYLES,
      props.defaultStyle ?? 'professional'
    )
  })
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
  const value = useMemo(() => ({ style, setStyle }), [style, setStyle])

  return (
    <SiteStyleContext value={value}>
      <ThemeScope resolvedTheme={style === 'console' ? resolvedTheme : 'light'}>
        {props.children}
      </ThemeScope>
    </SiteStyleContext>
  )
}

export function SiteThemeScope(props: { children: ReactNode }) {
  const { style } = useContext(SiteStyleContext)
  return (
    <ThemeScope resolvedTheme={style === 'console' ? 'dark' : 'light'}>
      {props.children}
    </ThemeScope>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useSiteStyle = () => useContext(SiteStyleContext)
