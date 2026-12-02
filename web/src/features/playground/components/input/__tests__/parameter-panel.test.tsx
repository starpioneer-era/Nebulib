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
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { DEFAULT_CONFIG, DEFAULT_PARAMETER_ENABLED } from '../../../constants'
import type { ParameterEnabled, PlaygroundConfig } from '../../../types'
import {
  PlaygroundParameterContent,
  PlaygroundParameterPanel,
} from '../playground-parameter-panel'

const initialWidth = window.innerWidth

beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: HTMLElement) {
      return new DOMRect(
        0,
        0,
        this.getAttribute('data-slot') === 'slider-thumb' ? 12 : 240,
        24
      )
    }
  )
})

afterEach(() => {
  Object.defineProperty(window, 'innerWidth', {
    configurable: true,
    value: initialWidth,
  })
})

function ParameterHarness(props: { disabled?: boolean; mobile?: boolean }) {
  const [config, setConfig] = useState<PlaygroundConfig>({ ...DEFAULT_CONFIG })
  const [parameterEnabled, setParameterEnabled] = useState<ParameterEnabled>({
    ...DEFAULT_PARAMETER_ENABLED,
  })
  const panelProps = {
    config,
    parameterEnabled,
    disabled: props.disabled,
    onConfigChange: <K extends keyof PlaygroundConfig>(
      key: K,
      value: PlaygroundConfig[K]
    ) => {
      setConfig((previous) => ({ ...previous, [key]: value }))
    },
    onParameterEnabledChange: (key: keyof ParameterEnabled, value: boolean) => {
      setParameterEnabled((previous) => ({ ...previous, [key]: value }))
    },
  }
  return props.mobile ? (
    <PlaygroundParameterPanel {...panelProps} />
  ) : (
    <PlaygroundParameterContent {...panelProps} />
  )
}

describe('playground parameter panel', () => {
  it('shows common controls immediately and reveals advanced controls with the keyboard', async () => {
    const user = userEvent.setup()
    render(<ParameterHarness />)

    expect(
      screen.getByRole('heading', { name: 'Common parameters' })
    ).toBeVisible()
    expect(
      await screen.findByRole('slider', { name: 'Temperature' })
    ).toBeVisible()
    expect(screen.getByRole('spinbutton', { name: 'Max Tokens' })).toBeVisible()
    const advanced = screen.getByRole('button', { name: 'Advanced parameters' })
    expect(advanced).toHaveAttribute('aria-expanded', 'false')
    expect(
      screen.queryByRole('slider', { name: 'Top P' })
    ).not.toBeInTheDocument()

    advanced.focus()
    await user.keyboard('{Enter}')
    expect(advanced).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('slider', { name: 'Top P' })).toBeVisible()
    expect(screen.getByRole('spinbutton', { name: 'Seed' })).toBeVisible()
  })

  it('enables a common field, applies its existing numeric bound, and retains its value when disabled', async () => {
    const user = userEvent.setup()
    render(<ParameterHarness />)

    const maxTokens = screen.getByRole('spinbutton', { name: 'Max Tokens' })
    const enabled = screen.getByRole('switch', { name: 'Enable Max Tokens' })
    expect(maxTokens).toBeDisabled()
    await user.click(enabled)
    expect(enabled).toHaveAttribute('aria-checked', 'true')
    expect(maxTokens).toBeEnabled()
    await user.clear(maxTokens)
    await user.type(maxTokens, '250000')
    expect(maxTokens).toHaveValue(200000)
    await user.click(enabled)
    expect(maxTokens).toBeDisabled()
    expect(maxTokens).toHaveValue(200000)
  })

  it('keeps common and expanded advanced fields read-only while generation disables parameters', async () => {
    const user = userEvent.setup()
    render(<ParameterHarness disabled />)
    await user.click(
      screen.getByRole('button', { name: 'Advanced parameters' })
    )

    for (const toggle of screen.getAllByRole('switch')) {
      expect(toggle).toHaveAttribute('aria-disabled', 'true')
    }
    expect(
      screen.getByRole('spinbutton', { name: 'Max Tokens' })
    ).toBeDisabled()
    expect(screen.getByRole('spinbutton', { name: 'Seed' })).toBeDisabled()
    const temperature = screen.getByRole('slider', { name: 'Temperature' })
    expect(temperature).toBeDisabled()
  })

  it('opens parameters in a mobile sheet and restores focus after Escape', async () => {
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      value: 375,
    })
    const user = userEvent.setup()
    render(<ParameterHarness mobile />)
    const trigger = screen.getByRole('button', { name: 'Parameters' })

    await user.click(trigger)
    expect(
      await screen.findByRole('dialog', { name: 'Parameter settings' })
    ).toBeVisible()
    expect(
      screen.getByRole('heading', { name: 'Common parameters' })
    ).toBeVisible()
    expect(
      screen.getByText('Only enabled parameters are sent with the request.')
    ).toBeVisible()
    await user.keyboard('{Escape}')
    await waitFor(() =>
      expect(
        screen.queryByRole('dialog', { name: 'Parameter settings' })
      ).not.toBeInTheDocument()
    )
    expect(trigger).toHaveFocus()
  })
})
