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
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { SidebarProvider } from '@/components/ui/sidebar'
import { DirectionProvider } from '@/context/direction-provider'
import { LayoutProvider } from '@/context/layout-provider'
import { SiteStyleProvider } from '@/context/site-style-provider'
import { ThemeCustomizationProvider } from '@/context/theme-customization-provider'
import { ThemeProvider } from '@/context/theme-provider'

import { ConfigDrawer } from '../config-drawer'

function SettingsFixture() {
  return (
    <DirectionProvider>
      <ThemeProvider defaultTheme='light'>
        <ThemeCustomizationProvider>
          <LayoutProvider>
            <SiteStyleProvider>
              <SidebarProvider>
                <ConfigDrawer />
              </SidebarProvider>
            </SiteStyleProvider>
          </LayoutProvider>
        </ThemeCustomizationProvider>
      </ThemeProvider>
    </DirectionProvider>
  )
}

beforeEach(() => {
  localStorage.clear()
  vi.stubEnv('DEV', true)
})
afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
  localStorage.clear()
  document.documentElement.removeAttribute('data-site-style')
})

it('offers experimental styles inside the existing theme settings only in development', async () => {
  const user = userEvent.setup()
  render(<SettingsFixture />)
  expect(
    screen.queryByRole('button', { name: 'Visual style' })
  ).not.toBeInTheDocument()
  const trigger = screen.getByRole('button', { name: 'Open theme settings' })
  trigger.focus()
  await user.keyboard('{Enter}')
  expect(
    await screen.findByRole('dialog', { name: 'Theme Settings' })
  ).toBeVisible()
  expect(screen.getByText('Development preview')).toBeVisible()
  const styleTrigger = screen.getByRole('button', { name: 'Visual style' })
  styleTrigger.focus()
  await user.keyboard('{Enter}')
  await user.keyboard('{End}{Enter}')
  expect(document.documentElement).toHaveAttribute('data-site-style', 'console')
  expect(localStorage.getItem('newapi:site-style:v1')).toBe('console')
  await user.keyboard('{Escape}')
  await waitFor(() =>
    expect(styleTrigger).toHaveAttribute('aria-expanded', 'false')
  )
  expect(styleTrigger).toHaveFocus()
})

it('hides development styles in production while preserving the regular theme settings', async () => {
  vi.stubEnv('DEV', false)
  localStorage.setItem('newapi:site-style:v1', 'cartoon')
  const user = userEvent.setup()
  render(<SettingsFixture />)
  await user.click(screen.getByRole('button', { name: 'Open theme settings' }))
  expect(
    await screen.findByRole('dialog', { name: 'Theme Settings' })
  ).toBeVisible()
  expect(screen.queryByText('Development preview')).not.toBeInTheDocument()
  expect(
    screen.queryByRole('button', { name: 'Visual style' })
  ).not.toBeInTheDocument()
  expect(screen.getByRole('radio', { name: 'Select light' })).toBeVisible()
  expect(document.documentElement).toHaveAttribute(
    'data-site-style',
    'professional'
  )
  expect(localStorage.getItem('newapi:site-style:v1')).toBe('cartoon')
})

it('resets the development style along with the other appearance preferences', async () => {
  localStorage.setItem('newapi:site-style:v1', 'cartoon')
  const user = userEvent.setup()
  render(<SettingsFixture />)
  await user.click(screen.getByRole('button', { name: 'Open theme settings' }))
  await user.click(
    await screen.findByRole('button', {
      name: 'Reset all settings to default values',
    })
  )
  expect(document.documentElement).toHaveAttribute(
    'data-site-style',
    'professional'
  )
  expect(localStorage.getItem('newapi:site-style:v1')).toBe('professional')
})
