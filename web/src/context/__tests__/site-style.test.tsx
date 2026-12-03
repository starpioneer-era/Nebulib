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
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StrictMode } from 'react'
import { createPortal } from 'react-dom'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { SiteStyleSwitcher } from '@/components/site-style-switcher'
import { THEME_STORAGE_KEYS } from '@/lib/theme-storage'

import {
  SiteStyleProvider,
  SiteThemeScope,
  useSiteStyle,
} from '../site-style-provider'
import { ThemeProvider, useTheme } from '../theme-provider'

const styleStorageKey = 'newapi:site-style:v1'

function ThemeReadout(props: { label: string }) {
  const theme = useTheme()
  return (
    <output aria-label={props.label}>
      {theme.theme} / {theme.resolvedTheme}
    </output>
  )
}

function StyleFixture() {
  return (
    <StrictMode>
      <ThemeProvider defaultTheme='light'>
        <ThemeReadout label='Saved theme' />
        <SiteStyleProvider>
          <SiteStyleSwitcher />
          <ThemeReadout label='Site theme' />
          <SiteThemeScope>
            <ThemeReadout label='Page theme' />
            {createPortal(<ThemeReadout label='Portal theme' />, document.body)}
          </SiteThemeScope>
        </SiteStyleProvider>
      </ThemeProvider>
    </StrictMode>
  )
}

beforeEach(() => {
  localStorage.clear()
  localStorage.setItem(THEME_STORAGE_KEYS.mode, 'dark')
  document.documentElement.removeAttribute('data-site-style')
})

afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
  localStorage.clear()
  document.documentElement.removeAttribute('data-site-style')
  document.documentElement.classList.remove('light', 'dark')
})

it('defaults to professional and gives page and portal content a light appearance without changing the saved dark mode', () => {
  const view = render(<StyleFixture />)

  expect(document.documentElement).toHaveAttribute(
    'data-site-style',
    'professional'
  )
  expect(screen.getByLabelText('Saved theme')).toHaveTextContent('dark / dark')
  expect(screen.getByLabelText('Site theme')).toHaveTextContent('dark / light')
  expect(screen.getByLabelText('Page theme')).toHaveTextContent('dark / light')
  expect(screen.getByLabelText('Portal theme')).toHaveTextContent(
    'dark / light'
  )
  expect(view.container).not.toContainElement(
    screen.getByLabelText('Portal theme')
  )
  expect(localStorage.getItem(THEME_STORAGE_KEYS.mode)).toBe('dark')
  expect(document.documentElement).toHaveClass('dark')
})

it('switches with the keyboard, restores the selected style after remounting, and keeps the original light preference', async () => {
  localStorage.setItem(THEME_STORAGE_KEYS.mode, 'light')
  const user = userEvent.setup()
  const view = render(<StyleFixture />)
  const trigger = screen.getByRole('button', { name: 'Visual style' })
  await user.tab()
  expect(trigger).toHaveFocus()
  await user.keyboard('{Enter}')
  expect(
    await screen.findByRole('menuitemradio', { name: 'Professional' })
  ).toHaveAttribute('aria-checked', 'true')
  await user.keyboard('{End}')
  expect(
    screen.getByRole('menuitemradio', { name: 'Dark console' })
  ).toHaveFocus()
  await user.keyboard('{Enter}')

  expect(
    screen.getByRole('menuitemradio', { name: 'Dark console' })
  ).toHaveAttribute('aria-checked', 'true')
  await user.keyboard('{Escape}')
  await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'))
  expect(trigger).toHaveFocus()
  expect(document.documentElement).toHaveAttribute('data-site-style', 'console')
  expect(localStorage.getItem(styleStorageKey)).toBe('console')
  expect(screen.getByLabelText('Site theme')).toHaveTextContent('light / light')
  expect(screen.getByLabelText('Page theme')).toHaveTextContent('light / dark')
  expect(screen.getByLabelText('Portal theme')).toHaveTextContent(
    'light / dark'
  )
  expect(document.documentElement).toHaveClass('light')
  expect(localStorage.getItem(THEME_STORAGE_KEYS.mode)).toBe('light')

  view.unmount()
  render(<StyleFixture />)
  expect(document.documentElement).toHaveAttribute('data-site-style', 'console')
  await user.click(screen.getByRole('button', { name: 'Visual style' }))
  expect(
    await screen.findByRole('menuitemradio', { name: 'Dark console' })
  ).toHaveAttribute('aria-checked', 'true')
  await user.click(screen.getByRole('menuitemradio', { name: 'Cartoon' }))
  expect(document.documentElement).toHaveAttribute('data-site-style', 'cartoon')
  expect(localStorage.getItem(styleStorageKey)).toBe('cartoon')
  expect(screen.getByLabelText('Page theme')).toHaveTextContent('light / light')
  expect(screen.getByLabelText('Portal theme')).toHaveTextContent(
    'light / light'
  )
  expect(localStorage.getItem(THEME_STORAGE_KEYS.mode)).toBe('light')
})

it('falls back to professional when a saved style is unrecognized', async () => {
  localStorage.setItem(styleStorageKey, 'unknown-style')
  const user = userEvent.setup()
  render(<StyleFixture />)

  expect(document.documentElement).toHaveAttribute(
    'data-site-style',
    'professional'
  )
  await user.click(screen.getByRole('button', { name: 'Visual style' }))
  expect(
    await screen.findByRole('menuitemradio', { name: 'Professional' })
  ).toHaveAttribute('aria-checked', 'true')
  expect(
    screen.getByRole('menuitemradio', { name: 'Dark console' })
  ).toHaveAttribute('aria-checked', 'false')
  expect(screen.getByLabelText('Portal theme')).toHaveTextContent(
    'dark / light'
  )
})

it('renders the default professional style when its storage cannot be read', () => {
  const getItem = localStorage.getItem.bind(localStorage)
  vi.spyOn(localStorage, 'getItem').mockImplementation((key) => {
    if (key === styleStorageKey) {
      throw new DOMException('Storage unavailable', 'SecurityError')
    }
    return getItem(key)
  })
  render(<StyleFixture />)

  expect(document.documentElement).toHaveAttribute(
    'data-site-style',
    'professional'
  )
  expect(screen.getByLabelText('Page theme')).toHaveTextContent('dark / light')
  expect(screen.getByLabelText('Saved theme')).toHaveTextContent('dark / dark')
  expect(screen.getByRole('button', { name: 'Visual style' })).toBeEnabled()
})

it('keeps style switching usable when saving the choice fails', async () => {
  vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
    throw new DOMException('Storage full', 'QuotaExceededError')
  })
  const user = userEvent.setup()
  render(<StyleFixture />)
  await user.click(screen.getByRole('button', { name: 'Visual style' }))
  await user.click(
    await screen.findByRole('menuitemradio', { name: 'Dark console' })
  )

  expect(document.documentElement).toHaveAttribute('data-site-style', 'console')
  expect(screen.getByLabelText('Page theme')).toHaveTextContent('dark / dark')
  expect(screen.getByLabelText('Portal theme')).toHaveTextContent('dark / dark')
  expect(localStorage.getItem(THEME_STORAGE_KEYS.mode)).toBe('dark')
  await user.keyboard('{Escape}')
  await user.click(screen.getByRole('button', { name: 'Visual style' }))
  expect(
    await screen.findByRole('menuitemradio', { name: 'Dark console' })
  ).toHaveAttribute('aria-checked', 'true')
  await user.click(screen.getByRole('menuitemradio', { name: 'Cartoon' }))
  expect(document.documentElement).toHaveAttribute('data-site-style', 'cartoon')
  expect(screen.getByLabelText('Portal theme')).toHaveTextContent(
    'dark / light'
  )
})

it('restores a saved professional selection with light page and portal colors after remounting', async () => {
  localStorage.setItem(styleStorageKey, 'console')
  const user = userEvent.setup()
  const view = render(<StyleFixture />)

  await user.click(screen.getByRole('button', { name: 'Visual style' }))
  await user.click(
    await screen.findByRole('menuitemradio', { name: 'Professional' })
  )
  expect(localStorage.getItem(styleStorageKey)).toBe('professional')
  expect(screen.getByLabelText('Portal theme')).toHaveTextContent(
    'dark / light'
  )

  view.unmount()
  render(<StyleFixture />)
  expect(document.documentElement).toHaveAttribute(
    'data-site-style',
    'professional'
  )
  expect(screen.getByLabelText('Page theme')).toHaveTextContent('dark / light')
  expect(screen.getByLabelText('Portal theme')).toHaveTextContent(
    'dark / light'
  )
  expect(localStorage.getItem(THEME_STORAGE_KEYS.mode)).toBe('dark')
  await user.click(screen.getByRole('button', { name: 'Visual style' }))
  expect(
    await screen.findByRole('menuitemradio', { name: 'Professional' })
  ).toHaveAttribute('aria-checked', 'true')
})

it('keeps a previously saved cartoon selection available when professional becomes the new default', async () => {
  localStorage.setItem(styleStorageKey, 'cartoon')
  const user = userEvent.setup()
  render(<StyleFixture />)

  expect(document.documentElement).toHaveAttribute('data-site-style', 'cartoon')
  expect(screen.getByLabelText('Portal theme')).toHaveTextContent(
    'dark / light'
  )
  await user.click(screen.getByRole('button', { name: 'Visual style' }))
  expect(
    await screen.findByRole('menuitemradio', { name: 'Cartoon' })
  ).toHaveAttribute('aria-checked', 'true')
  expect(
    screen.getByRole('menuitemradio', { name: 'Professional' })
  ).toHaveAttribute('aria-checked', 'false')
})

it.each(['cartoon', 'console'])(
  'uses professional in production without overwriting a saved %s development style',
  (savedStyle) => {
    vi.stubEnv('DEV', false)
    localStorage.setItem(styleStorageKey, savedStyle)
    render(<StyleFixture />)
    expect(document.documentElement).toHaveAttribute(
      'data-site-style',
      'professional'
    )
    expect(localStorage.getItem(styleStorageKey)).toBe(savedStyle)
    expect(
      screen.queryByRole('button', { name: 'Visual style' })
    ).not.toBeInTheDocument()
  }
)

function StyleUpdateFixture() {
  const { style, setStyle } = useSiteStyle()
  return (
    <button type='button' onClick={() => setStyle('cartoon')}>
      {style}
    </button>
  )
}

it('does not allow a production consumer to activate or persist experimental styles', async () => {
  vi.stubEnv('DEV', false)
  localStorage.setItem(styleStorageKey, 'console')
  const user = userEvent.setup()
  render(
    <ThemeProvider>
      <SiteStyleProvider defaultStyle='cartoon'>
        <StyleUpdateFixture />
      </SiteStyleProvider>
    </ThemeProvider>
  )
  await user.click(screen.getByRole('button', { name: 'professional' }))
  expect(document.documentElement).toHaveAttribute(
    'data-site-style',
    'professional'
  )
  expect(localStorage.getItem(styleStorageKey)).toBe('console')
})

it.each([
  ['carbon', 'lime'],
  ['lime', 'lime'],
  ['gold', 'gold'],
])(
  'opens %s, persists %s within the tab, and restores the original palette',
  (requested, expected) => {
    const originalUrl = window.location.href
    try {
      window.history.replaceState(null, '', `/?palette=${requested}`)
      const view = render(<StyleFixture />)
      expect(document.documentElement).toHaveAttribute('data-carbon', expected)
      expect(screen.getByLabelText('Page theme')).toHaveTextContent(
        'dark / dark'
      )
      view.unmount()
      window.history.replaceState(null, '', '/docs')
      const docs = render(<StyleFixture />)
      expect(document.documentElement).toHaveAttribute('data-carbon', expected)
      docs.unmount()
      window.history.replaceState(null, '', '/?palette=original')
      render(<StyleFixture />)
      expect(document.documentElement).not.toHaveAttribute('data-carbon')
      expect(screen.getByLabelText('Page theme')).toHaveTextContent(
        'dark / light'
      )
    } finally {
      window.history.replaceState(null, '', originalUrl)
      sessionStorage.removeItem('nebulib:palette')
    }
  }
)
