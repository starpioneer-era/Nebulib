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
import { ArrowLeft, Check, Clock3, CircleAlert, RefreshCw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { Button } from '@/components/ui/button'

import { getUserBillingHistory, isApiSuccess } from './api'
import {
  formatOrderAmount,
  formatTimestamp,
  getPaymentMethodName,
  getStatusConfig,
} from './lib/billing'
import type { TopupRecord } from './types'

import '@/styles/wallet-center.css'

interface Navigation {
  onBack: () => void
  onHistory?: () => void
  cancelled?: boolean
}
const maxChecks = 6
export function OrderResult({
  order,
  onBack,
  onHistory,
  cancelled,
}: Navigation & { order: string }) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<
    TopupRecord | 'loading' | 'missing' | 'error'
  >('loading')
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    let active = true
    let timer: ReturnType<typeof setTimeout> | undefined
    setResult('loading')
    setPaused(false)
    async function check(remaining: number) {
      try {
        const response = await getUserBillingHistory(1, 10, order)
        if (!active) return
        if (!isApiSuccess(response) || !response.data) {
          setResult('error')
          return
        }
        // Search may return partial matches. Only the server's exact record is authoritative.
        const record = response.data.items.find(
          (item) => item.trade_no === order
        )
        setResult(record ?? 'missing')
        if (record?.status !== 'pending' || cancelled) return
        if (remaining === 0) {
          setPaused(true)
          return
        }
        timer = setTimeout(() => void check(remaining - 1), 5000)
      } catch {
        if (active) setResult('error')
      }
    }
    void check(maxChecks)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [order, attempt, cancelled])
  return (
    <OrderReceipt
      result={result}
      onHistory={onHistory}
      cancelled={cancelled}
      paused={paused}
      onBack={onBack}
      onRefresh={() => setAttempt((n) => n + 1)}
    />
  )
}
export function OrderReceipt({
  result,
  onBack,
  onRefresh,
  onHistory,
  cancelled,
  paused,
  pendingTitle,
  pendingDescription,
  extraDetail,
}: Navigation & {
  pendingTitle?: string
  pendingDescription?: string
  extraDetail?: React.ReactNode
  paused?: boolean
  result: TopupRecord | 'loading' | 'missing' | 'error'
  onRefresh?: () => void
}) {
  const { t } = useTranslation()
  const record = typeof result === 'object' ? result : null
  const state = typeof result === 'string' ? result : result.status
  let Icon = CircleAlert
  if (state === 'success') Icon = Check
  if (state === 'pending' || state === 'loading') Icon = Clock3
  let title = record
    ? t(getStatusConfig(record.status).label)
    : t('Unable to load order')
  if (state === 'success') title = t('Top-up successful')
  if (state === 'pending') {
    title = pendingTitle ?? t('Awaiting payment confirmation')
  }
  if (state === 'pending' && cancelled) title = t('You left checkout')
  if (state === 'loading') title = t('Loading...')
  if (state === 'missing') title = t('Order not found')
  return (
    <section className='wallet-receipt' aria-live='polite'>
      <div className='wallet-seal' data-state={state}>
        <Icon aria-hidden size={30} />
      </div>
      <h1>{title}</h1>
      {state === 'pending' && (
        <p>
          {pendingDescription ??
            t('Already paid? Wait for confirmation before trying again.')}
        </p>
      )}
      {state === 'pending' && !cancelled && onRefresh && (
        <p>
          {paused
            ? t(
                'Automatic checks have stopped. Refresh or check your order history later.'
              )
            : t('Checking every 5 seconds for up to 30 seconds.')}
        </p>
      )}
      {record && (
        <dl>
          <div>
            <dt>{t('Topup Amount')}</dt>
            <dd>{formatOrderAmount(record)}</dd>
          </div>
          <div>
            <dt>{t('Payment Method')}</dt>
            <dd>{getPaymentMethodName(record.payment_method, t)}</dd>
          </div>
          <div>
            <dt>{t('Order number')}</dt>
            <dd className='flex min-w-0 items-center gap-1'>
              <span className='min-w-0 font-mono text-xs [overflow-wrap:anywhere]'>
                {record.trade_no}
              </span>
              <CopyButton
                value={record.trade_no}
                aria-label={t('Copy order number')}
                className='size-8'
              />
            </dd>
          </div>
          <div>
            <dt>{t('Created at')}</dt>
            <dd>{formatTimestamp(record.create_time)}</dd>
          </div>
          {extraDetail}
          {!!record.complete_time && record.status === 'success' && (
            <div>
              <dt>{t('Completed at')}</dt>
              <dd>{formatTimestamp(record.complete_time)}</dd>
            </div>
          )}
        </dl>
      )}
      <div className='flex flex-wrap justify-center gap-2'>
        <Button onClick={onBack}>
          <ArrowLeft />
          {t('Back to wallet')}
        </Button>
        {onHistory && (
          <Button variant='outline' onClick={onHistory}>
            {t('View order history')}
          </Button>
        )}
        {onRefresh && state !== 'success' && (
          <Button
            variant='outline'
            onClick={onRefresh}
            disabled={state === 'loading'}
          >
            <RefreshCw />
            {t('Refresh')}
          </Button>
        )}
      </div>
    </section>
  )
}
