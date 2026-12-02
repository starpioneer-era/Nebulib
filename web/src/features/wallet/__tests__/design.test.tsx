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
import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createInstance } from 'i18next'
import { useState, type ComponentProps } from 'react'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { beforeEach, expect, it, vi } from 'vitest'

import en from '@/i18n/locales/en.json'
import zh from '@/i18n/locales/zh.json'

import { RechargeFormCard } from '../components/recharge-form-card'
import { WalletOverview } from '../components/wallet-overview'
import { WalletStatsCard } from '../components/wallet-stats-card'
import type { TopupInfo } from '../types'

const i18n = createInstance()

beforeEach(async () => {
  await i18n.use(initReactI18next).init({
    lng: 'en',
    fallbackLng: 'en',
    resources: { en, zh },
    interpolation: { escapeValue: false },
  })
})

function formProps(): ComponentProps<typeof RechargeFormCard> & {
  topupInfo: TopupInfo
} {
  return {
    topupInfo: {
      enable_online_topup: true,
      enable_stripe_topup: false,
      pay_methods: [{ name: 'Test payment', type: 'test', min_topup: 20 }],
      min_topup: 1,
      stripe_min_topup: 1,
      amount_options: [10, 20],
      discount: {},
    },
    presetAmounts: [{ value: 10 }, { value: 20 }],
    selectedPreset: 10,
    topupAmount: 10,
    paymentAmount: 10,
    calculating: false,
    paymentLoading: null,
    redemptionCode: '',
    redeeming: false,
    onSelectPreset: vi.fn(),
    onTopupAmountChange: vi.fn(),
    onPaymentMethodSelect: vi.fn(),
    onRedemptionCodeChange: vi.fn(),
    onRedeem: vi.fn(),
    onOpenBilling: vi.fn(),
  }
}

it('keeps the wallet introduction and three payment guidance steps readable in both languages', async () => {
  render(
    <I18nextProvider i18n={i18n}>
      <WalletOverview />
    </I18nextProvider>
  )
  expect(
    screen.getByRole('heading', { name: 'Wallet & credits', level: 1 })
  ).toBeVisible()
  expect(screen.getAllByRole('listitem')).toHaveLength(3)
  expect(
    screen.getByText('Use a payment method currently available on this site.')
  ).toBeVisible()
  await act(() => i18n.changeLanguage('zh'))
  expect(
    screen.getByRole('heading', { name: '余额与充值', level: 1 })
  ).toBeVisible()
  expect(screen.getByText('选择本站当前提供的支付方式。')).toBeVisible()
})

it('announces the selected amount and updates it after keyboard activation', async () => {
  const props = formProps()
  function SelectableForm() {
    const [selected, setSelected] = useState(10)
    return (
      <RechargeFormCard
        {...props}
        selectedPreset={selected}
        onSelectPreset={(preset) => setSelected(preset.value)}
      />
    )
  }
  const user = userEvent.setup()
  render(
    <I18nextProvider i18n={i18n}>
      <SelectableForm />
    </I18nextProvider>
  )
  const first = screen.getByRole('button', { name: /^10 / })
  const second = screen.getByRole('button', { name: /^20 / })
  expect(first).toHaveAttribute('aria-pressed', 'true')
  expect(second).toHaveAttribute('aria-pressed', 'false')
  await user.tab()
  expect(screen.getByRole('button', { name: 'Order History' })).toHaveFocus()
  await user.tab()
  expect(first).toHaveFocus()
  await user.tab()
  expect(second).toHaveFocus()
  await user.keyboard(' ')
  expect(second).toHaveAttribute('aria-pressed', 'true')
  expect(first).toHaveAttribute('aria-pressed', 'false')
})

it('keeps payment disabled below its minimum and retains the order history action', async () => {
  const props = formProps()
  const user = userEvent.setup()
  render(
    <I18nextProvider i18n={i18n}>
      <RechargeFormCard {...props} />
    </I18nextProvider>
  )
  const payment = screen.getByRole('button', { name: /Test payment/ })
  expect(payment).toBeDisabled()
  expect(payment).toHaveAccessibleName(/Minimum topup amount: 20/)
  await user.click(payment)
  expect(props.onPaymentMethodSelect).not.toHaveBeenCalled()
  await user.click(screen.getByRole('button', { name: 'Order History' }))
  expect(props.onOpenBilling).toHaveBeenCalledOnce()
})

it('keeps configured payment actions disabled while a payment is loading', () => {
  const props = formProps()
  render(
    <I18nextProvider i18n={i18n}>
      <RechargeFormCard {...props} topupAmount={20} paymentLoading='test' />
    </I18nextProvider>
  )
  expect(screen.getByRole('button', { name: 'Test payment' })).toBeDisabled()
})

it('shows the original unavailable message without inventing payment options when none are configured', () => {
  const props = formProps()
  render(
    <I18nextProvider i18n={i18n}>
      <RechargeFormCard
        {...props}
        topupInfo={{
          ...props.topupInfo,
          enable_online_topup: false,
          pay_methods: [],
        }}
      />
    </I18nextProvider>
  )
  expect(screen.getByRole('alert')).toHaveTextContent(
    'Online topup is not enabled.'
  )
  expect(
    screen.queryByRole('button', { name: /Test payment/ })
  ).not.toBeInTheDocument()
  expect(screen.getByLabelText('Have a Code?')).toBeVisible()
})

it('replaces the loading summary with labeled account figures without changing their values', () => {
  const { rerender } = render(
    <I18nextProvider i18n={i18n}>
      <WalletStatsCard user={null} loading />
    </I18nextProvider>
  )
  expect(screen.getByLabelText('Account overview')).toHaveAttribute(
    'aria-busy',
    'true'
  )
  expect(screen.queryByText('Current Balance')).not.toBeInTheDocument()
  rerender(
    <I18nextProvider i18n={i18n}>
      <WalletStatsCard user={null} />
    </I18nextProvider>
  )
  const overview = screen.getByLabelText('Account overview')
  expect(overview).not.toHaveAttribute('aria-busy', 'true')
  expect(within(overview).getAllByRole('term')).toHaveLength(3)
  expect(within(overview).getByText('Current Balance')).toBeVisible()
  expect(within(overview).getByText('API Requests')).toBeVisible()
  expect(within(overview).getByText('0')).toBeVisible()
})
