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
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createInstance } from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { beforeAll, expect, it, vi } from 'vitest'

import en from '@/i18n/locales/en.json'
import zh from '@/i18n/locales/zh.json'

import { getUserBillingHistory } from '../api'
import { PaymentConfirmDialog } from '../components/dialogs/payment-confirm-dialog'
import { getStatusConfig } from '../lib/billing'
import { OrderResult } from '../order-result'
import type { TopupRecord } from '../types'

vi.mock('../api', () => ({
  getUserBillingHistory: vi.fn(),
  isApiSuccess: (res: { success: boolean }) => res.success,
}))
const i18n = createInstance()
beforeAll(async () => {
  await i18n
    .use(initReactI18next)
    .init({ lng: 'en', fallbackLng: 'en', resources: { en, zh } })
})
const record: TopupRecord = {
  id: 1,
  trade_no: 'demo-123',
  payment_method: 'stripe',
  user_id: 1,
  amount: 10,
  money: 10,
  status: 'success',
  create_time: 1700000000,
}
it('distinguishes a failed order from pending and unrecognized states', () => {
  expect(getStatusConfig('failed').label).toBe('Failed')
  expect(getStatusConfig('other' as TopupRecord['status']).label).toBe(
    'Unknown'
  )
})
it('never shows success for a partial order match', async () => {
  vi.mocked(getUserBillingHistory).mockResolvedValueOnce({
    success: true,
    data: { items: [record], total: 1 },
  })
  render(
    <I18nextProvider i18n={i18n}>
      <OrderResult order='demo-12' onBack={vi.fn()} />
    </I18nextProvider>
  )
  expect(await screen.findByText('Order not found')).toBeTruthy()
  expect(screen.queryByText('Top-up successful')).toBeNull()
})
it('does not allow checkout when a quote is unavailable', async () => {
  render(
    <I18nextProvider i18n={i18n}>
      <PaymentConfirmDialog
        open
        onOpenChange={vi.fn()}
        onConfirm={vi.fn()}
        topupAmount={10}
        paymentAmount={0}
        calculating={false}
        processing={false}
        paymentMethod={{ type: 'stripe', name: 'Stripe' }}
        discountRate={1}
        usdExchangeRate={1}
      />
    </I18nextProvider>
  )
  expect(
    (
      await screen.findByRole('button', { name: 'Continue to checkout' })
    ).hasAttribute('disabled')
  ).toBe(true)
})
it('refreshes a pending order and only accepts the exact record', async () => {
  const user = userEvent.setup()
  vi.mocked(getUserBillingHistory)
    .mockResolvedValueOnce({
      success: true,
      data: {
        items: [
          { ...record, trade_no: 'demo-1234' },
          { ...record, status: 'pending' },
        ],
        total: 2,
      },
    })
    .mockResolvedValueOnce({
      success: true,
      data: { items: [record], total: 1 },
    })
  render(
    <I18nextProvider i18n={i18n}>
      <OrderResult order={record.trade_no} onBack={vi.fn()} />
    </I18nextProvider>
  )
  expect(await screen.findByText('Awaiting payment confirmation')).toBeTruthy()
  expect(screen.queryByText('Top-up successful')).toBeNull()
  await user.click(screen.getByRole('button', { name: 'Refresh' }))
  expect(await screen.findByText('Top-up successful')).toBeTruthy()
  expect(getUserBillingHistory).toHaveBeenLastCalledWith(1, 10, record.trade_no)
})
