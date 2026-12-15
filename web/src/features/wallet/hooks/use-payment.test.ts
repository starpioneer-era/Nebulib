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
import { act, renderHook } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'

import { calculateStripeAmount, requestStripePayment } from '../api'
import { PAYMENT_TYPES } from '../constants'
import { requestPaymentAmount, usePayment } from './use-payment'

describe('payment amount routing', () => {
  test('uses the dedicated Waffo amount calculator', async () => {
    const calls: string[] = []
    const amount = await requestPaymentAmount(120, PAYMENT_TYPES.WAFFO, {
      regular: async () => {
        calls.push('regular')
        return { success: true, data: '1' }
      },
      stripe: async () => {
        calls.push('stripe')
        return { success: true, data: '2' }
      },
      waffo: async (request) => {
        calls.push(`waffo:${request.amount}`)
        return { success: true, data: '18.75' }
      },
      waffoPancake: async () => {
        calls.push('pancake')
        return { success: true, data: '4' }
      },
    })

    expect(amount).toBe(18.75)
    expect(calls).toEqual(['waffo:120'])
  })
})

vi.mock('../api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../api')>()),
  calculateStripeAmount: vi.fn(),
  requestStripePayment: vi.fn(),
}))

test('keeps the most recent Stripe quote when responses arrive out of order', async () => {
  let release!: () => void
  const slow = new Promise<void>((resolve) => {
    release = resolve
  })
  vi.mocked(calculateStripeAmount)
    .mockReturnValueOnce(
      slow.then(() => ({ message: 'success', data: '5.00' }))
    )
    .mockResolvedValueOnce({ message: 'success', data: '25.00' })
  const { result } = renderHook(() => usePayment())
  await act(async () => {
    const previous = result.current.calculatePaymentAmount(5, 'stripe')
    await result.current.calculatePaymentAmount(25, 'stripe')
    release()
    await previous
  })
  expect(result.current.amount).toBe(25)
  expect(result.current.calculating).toBe(false)
})

test('requests an order receipt once on double submit and rejects a non-HTTPS checkout link', async () => {
  const request = vi.mocked(requestStripePayment).mockResolvedValueOnce({
    message: 'success',
    data: { pay_link: 'http://checkout.invalid/session' },
  })
  const { result } = renderHook(() => usePayment())
  await act(async () => {
    const start = result.current.processPayment(10, 'stripe')
    expect(await result.current.processPayment(10, 'stripe')).toBe(false)
    expect(await start).toBe(false)
  })
  expect(request).toHaveBeenCalledExactlyOnceWith({
    amount: 10,
    payment_method: 'stripe',
    return_to_order: true,
  })
  expect(result.current.processing).toBe(false)
})
