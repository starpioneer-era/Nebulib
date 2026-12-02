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
import { readFileSync } from 'node:fs'

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Activity } from 'lucide-react'
import { describe, expect, it, vi } from 'vitest'

import { StatCard } from '../../ui/stat-card'
import { ApiInfoItemComponent } from '../api-info-item'

const route = {
  route: 'Primary model API endpoint for production clients',
  description: 'Use this address in a compatible client or server application.',
  url: 'https://gateway.example.com/a-long-platform-path/v1',
  color: 'green',
}

describe('overview reading layout', () => {
  it('keeps long metric names and descriptions readable beside the full value', () => {
    const title = 'Total requests made through your application gateway'
    const description =
      'Includes requests from every client connected to this account.'
    render(
      <StatCard
        title={title}
        value='12,345,678,901'
        description={description}
        icon={Activity}
      />
    )

    expect(screen.getByText('12,345,678,901')).toBeVisible()
    expect(screen.getByText(title)).toHaveClass('break-words')
    expect(screen.getByText(title)).not.toHaveClass('line-clamp-1')
    expect(screen.getByText(description)).toHaveClass('break-words')
    expect(screen.getByText(description)).not.toHaveClass('line-clamp-1')
  })

  it('wraps the full API address and copies it with the keyboard', async () => {
    const user = userEvent.setup()
    render(
      <ApiInfoItemComponent
        item={route}
        status={{ testing: false, error: false, latency: null }}
        onTest={vi.fn()}
      />
    )

    expect(screen.getByText(route.url)).toHaveClass('break-all')
    expect(screen.getByText(route.url)).not.toHaveClass('truncate')
    expect(screen.getByText(route.description)).toBeVisible()
    const copyButton = screen.getByRole('button', { name: 'Copy URL' })
    copyButton.focus()
    await user.keyboard('{Enter}')
    expect(await screen.findByRole('button', { name: 'Copied' })).toHaveFocus()
    expect(await navigator.clipboard.readText()).toBe(route.url)
  })

  it('keeps latency testing available through a named control after wrapping', async () => {
    const user = userEvent.setup()
    const onTest = vi.fn()
    render(
      <ApiInfoItemComponent
        item={route}
        status={{ testing: false, error: false, latency: null }}
        onTest={onTest}
      />
    )
    await user.click(screen.getByRole('button', { name: 'Test Latency' }))
    expect(onTest).toHaveBeenCalledExactlyOnceWith(route.url)
  })

  it('disables repeat latency checks while the existing request is pending', async () => {
    const user = userEvent.setup()
    const onTest = vi.fn()
    render(
      <ApiInfoItemComponent
        item={route}
        status={{ testing: true, error: false, latency: null }}
        onTest={onTest}
      />
    )
    const button = screen.getByRole('button', { name: 'Test Latency' })
    expect(button).toBeDisabled()
    expect(screen.getByText('Testing...')).toBeVisible()
    await user.click(button)
    expect(onTest).not.toHaveBeenCalled()
  })

  it('moves API controls below long addresses on narrow screens and limits fixed dashboard columns to wide screens', () => {
    const stylesheet = readFileSync('src/styles/dashboard-trial.css', 'utf8')
    expect(stylesheet).toMatch(
      /@media \(max-width: 639px\)[\s\S]*?\.dashboard-api-item > div:first-child\s*\{\s*flex-basis: 100%/
    )
    expect(stylesheet).toMatch(
      /@media \(min-width: 1100px\)[\s\S]*?\.dashboard-summary-layout\s*\{\s*grid-template-columns: minmax\(0, 1fr\) 20rem/
    )
    expect(stylesheet).toMatch(
      /@media \(min-width: 1400px\)[\s\S]*?\.dashboard-setup-grid/
    )
  })
})
