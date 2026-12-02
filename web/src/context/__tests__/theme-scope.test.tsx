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
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createPortal } from 'react-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { THEME_STORAGE_KEYS } from '@/lib/theme-storage'

import { ThemeProvider, ThemeScope, useTheme } from '../theme-provider'

function ThemeReadout(props: { label: string }) {
  const theme = useTheme()
  return (
    <output aria-label={props.label}>
      {theme.theme} / {theme.resolvedTheme}
    </output>
  )
}

function ScopedThemeControls() {
  const theme = useTheme()
  return (
    <>
      <button type='button' onClick={() => theme.setTheme('dark')}>
        Save dark preference
      </button>
      <button type='button' onClick={() => theme.resetTheme()}>
        Reset theme preference
      </button>
    </>
  )
}

function ThemeFixture(props: { showScope: boolean }) {
  return (
    <ThemeProvider defaultTheme='light'>
      <ThemeReadout label='Parent theme' />
      {props.showScope && (
        <ThemeScope resolvedTheme='dark'>
          <ThemeReadout label='Scoped theme' />
          <ScopedThemeControls />
          {createPortal(<ThemeReadout label='Portal theme' />, document.body)}
        </ThemeScope>
      )}
    </ThemeProvider>
  )
}

beforeEach(() => {
  localStorage.clear()
  localStorage.setItem(THEME_STORAGE_KEYS.mode, 'light')
})

afterEach(() => {
  cleanup()
  localStorage.clear()
  document.documentElement.classList.remove('light', 'dark')
})

describe('Theme scope', () => {
  it('gives descendants and portals a dark resolved theme without changing the parent preference', () => {
    const view = render(<ThemeFixture showScope />)

    expect(screen.getByLabelText('Scoped theme')).toHaveTextContent(
      'light / dark'
    )
    expect(screen.getByLabelText('Portal theme')).toHaveTextContent(
      'light / dark'
    )
    expect(view.container).not.toContainElement(
      screen.getByLabelText('Portal theme')
    )
    expect(screen.getByLabelText('Parent theme')).toHaveTextContent(
      'light / light'
    )
    expect(localStorage.getItem(THEME_STORAGE_KEYS.mode)).toBe('light')
    expect(document.documentElement).toHaveClass('light')
    expect(document.documentElement).not.toHaveClass('dark')
  })

  it('preserves parent theme controls and leaves the preference unchanged when the scope unmounts', async () => {
    const user = userEvent.setup()
    const view = render(<ThemeFixture showScope />)
    await user.click(
      screen.getByRole('button', { name: 'Save dark preference' })
    )
    expect(screen.getByLabelText('Parent theme')).toHaveTextContent(
      'dark / dark'
    )
    expect(localStorage.getItem(THEME_STORAGE_KEYS.mode)).toBe('dark')
    await user.click(
      screen.getByRole('button', { name: 'Reset theme preference' })
    )
    expect(screen.getByLabelText('Parent theme')).toHaveTextContent(
      'light / light'
    )
    expect(screen.getByLabelText('Scoped theme')).toHaveTextContent(
      'light / dark'
    )
    expect(localStorage.getItem(THEME_STORAGE_KEYS.mode)).toBeNull()

    view.rerender(<ThemeFixture showScope={false} />)

    expect(screen.queryByLabelText('Scoped theme')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Portal theme')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Parent theme')).toHaveTextContent(
      'light / light'
    )
    expect(localStorage.getItem(THEME_STORAGE_KEYS.mode)).toBeNull()
    expect(document.documentElement).toHaveClass('light')
    expect(document.documentElement).not.toHaveClass('dark')
  })
})
