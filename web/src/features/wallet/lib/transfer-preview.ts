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
import { z } from 'zod'

import { formatCurrencyFromUSD } from '@/lib/currency'

import type { CreemProduct, TopupStatus } from '../types'

export const transferSchema = z.object({
  amount: z
    .string()
    .trim()
    .regex(/^\d{1,7}(?:\.\d{1,2})?$/)
    .refine((value) => Number(value) > 0),
  receipt: z.union([
    z.literal('sample'),
    z
      .file()
      .min(1)
      .max(5 * 1024 * 1024)
      .mime(['application/pdf', 'image/png', 'image/jpeg']),
  ]),
})
export type TransferForm = z.infer<typeof transferSchema>

const entry = z.object({
  seq: z.number(),
  amount: z.number().optional(),
  action: z.enum(['submit', 'resubmit', 'approve', 'reject']),
  time: z.number(),
  reason: z.string().optional(),
})

const demoOrder = z.object({
  id: z.number().int().positive(),
  user_id: z.number(),
  trade_no: z.string(),
  amount: z.number().positive(),
  money: z.number().positive(),
  payment_method: z.enum(['stripe', 'creem', 'Business transfer']),
  status: z.enum(['pending', 'success', 'failed', 'expired']),
  create_time: z.number(),
  complete_time: z.number().optional(),
  sampleReceipt: z.boolean().optional(),
  receiptName: z.string().optional(),
  events: z.array(entry).optional(),
  exited: z.boolean().optional(),
})
export type DemoOrder = z.infer<typeof demoOrder>
export const demoKey = 'nebulib.wallet.preview.v1'
export const now = () => Math.floor(Date.now() / 1000)
export const displayCredit = (value: number) =>
  formatCurrencyFromUSD(value, {
    digitsLarge: 2,
    digitsSmall: 2,
    abbreviate: false,
  })

export function sample(
  id: number,
  status: TopupStatus,
  amount: number,
  product?: CreemProduct
): DemoOrder {
  return {
    id,
    status,
    user_id: 1,
    amount: product?.quota ?? amount,
    money: product?.price ?? amount,
    trade_no: `DEMO-${String(id).padStart(6, '0')}`,
    payment_method: product ? 'creem' : 'stripe',
    create_time: now() - Math.max(0, 5 - id) * 3600,
  }
}

export function initialOrders() {
  return [
    sample(4, 'pending', 10),
    sample(3, 'success', 50),
    sample(2, 'expired', 5),
    sample(1, 'failed', 100),
  ]
}

export function readOrders(): DemoOrder[] {
  try {
    const data = JSON.parse(sessionStorage.getItem(demoKey) ?? 'null')
    const parsed = z.array(demoOrder).min(4).safeParse(data)
    if (parsed.success) return parsed.data
  } catch {
    // Storage may be disabled in a private browser window.
  }
  return initialOrders()
}

// The starting balance includes the historical success. Derive all new
// credits from completed demo orders so repeated decisions cannot add funds.
export function demoBalance(orders: DemoOrder[]) {
  return (
    orders.reduce((cents, item) => {
      if (item.status !== 'success' || item.id === 3) return cents
      return cents + Math.round(item.money * 100)
    }, 3250) / 100
  )
}

export function decide(
  orders: DemoOrder[],
  id: number,
  decision: 'success' | 'failed',
  reason = ''
) {
  const time = now()
  return orders.map((item): DemoOrder => {
    if (item.id !== id || item.status !== 'pending') return item
    const next = { ...item, status: decision, complete_time: time }
    if (!item.events) return next
    if (decision === 'failed' && !reason.trim()) return item
    const event: z.infer<typeof entry> =
      decision === 'success'
        ? { seq: item.events.length + 1, action: 'approve', time }
        : {
            seq: item.events.length + 1,
            action: 'reject',
            time,
            reason: reason.trim(),
          }
    return { ...next, events: [...item.events, event] }
  })
}

export interface Filters {
  status: string
  channel: string
  period: string
}
export const allOrders = { status: '', channel: '', period: '' }
export function matchesOrder(
  order: DemoOrder,
  filters: Filters,
  keyword: string
) {
  return (
    (!filters.status || order.status === filters.status) &&
    (!filters.channel || order.payment_method === filters.channel) &&
    (!filters.period ||
      order.create_time >=
        Date.now() / 1000 - Number(filters.period) * 86400) &&
    order.trade_no.toLowerCase().includes(keyword.trim().toLowerCase())
  )
}
