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
import { ClipboardCheck, CreditCard, Landmark, RotateCcw } from 'lucide-react'
import { useEffect, useState, useRef } from 'react'
import { useTranslation } from 'react-i18next'

import { ConfirmDialog } from '@/components/confirm-dialog'
import { HomeReturnLink } from '@/components/layout/components/home-return-link'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { getCurrencyDisplay } from '@/lib/currency'

import { BillingHistoryView } from './components/dialogs/billing-history-dialog'
import { CreemConfirmDialog } from './components/dialogs/creem-confirm-dialog'
import { PaymentConfirmDialog } from './components/dialogs/payment-confirm-dialog'
import { RechargeFormCard } from './components/recharge-form-card'
import { WalletOverview } from './components/wallet-overview'
import { WalletStatsCard } from './components/wallet-stats-card'
import {
  FinancePreview,
  OrderFilters,
  TransferProgress,
} from './finance-preview'
import {
  allOrders,
  matchesOrder,
  decide,
  demoBalance,
  demoKey,
  initialOrders,
  now,
  readOrders,
  sample,
  type DemoOrder,
  type TransferForm,
} from './lib/transfer-preview'
import { OrderReceipt } from './order-result'
import { TransferPreview } from './transfer-preview'
import type { CreemProduct } from './types'

import '@/styles/site-design.css'
import '@/styles/wallet-trial.css'
import '@/styles/wallet-center.css'
import './transfer-preview.css'

const presets = [5, 10, 50, 100]
const stripe = { name: 'Stripe', type: 'stripe' }
export default function WalletPreview() {
  const { t, i18n } = useTranslation()
  const unit = getCurrencyDisplay().config.quotaPerUnit
  const [amount, setAmount] = useState(10)
  const [preset, setPreset] = useState<number | null>(10)
  const [records, setRecords] = useState(readOrders)
  const balance = demoBalance(records)
  const [finance, setFinance] = useState(false)
  const [resetKey, bumpReset] = useState(0)
  const [reset, setReset] = useState(false)
  const [volatile, setVolatile] = useState(false)
  const files = useRef(new Map<number, File>())
  const [filters, setFilters] = useState(allOrders)
  const [retryId, retry] = useState<number>()
  const previous = records.find(
    (r) => r.id === retryId && r.status === 'failed'
  )
  const pending = records.filter(
    (o) => o.events && o.status === 'pending'
  ).length
  useEffect(() => {
    try {
      sessionStorage.setItem(demoKey, JSON.stringify(records))
    } catch {
      setVolatile(true)
    }
  }, [records])
  const [dialog, setDialog] = useState<'history' | 'stripe' | 'creem' | null>(
    null
  )
  const [orderId, setOrderId] = useState<number>()
  const order = records.find((r) => r.id === orderId)
  const [method, setMethod] = useState('transfer')
  const [keyword, search] = useState('')
  const [page, setPage] = useState(1)
  const [size, setSize] = useState(10)
  const filtered = records.filter((r) => matchesOrder(r, filters, keyword))
  const product: CreemProduct = {
    name: 'Creem · USD 25',
    price: 25,
    quota: 25 * unit,
    currency: 'USD',
    productId: 'demo',
  }
  const close = () => setDialog(null)
  function openHistory() {
    setOrderId(undefined)
    setFilters(allOrders)
    search('')
    setPage(1)
    setDialog('history')
  }
  const reference =
    previous?.trade_no ??
    `WIRE-DEMO-${String(records.length + 1).padStart(4, '0')}`
  function submitTransfer(value: number, receipt: TransferForm['receipt']) {
    const next: DemoOrder = {
      ...sample(previous?.id ?? records.length + 1, 'pending', value),
      create_time: previous?.create_time ?? now(),
      trade_no: reference,
      payment_method: 'Business transfer',
      receiptName: receipt === 'sample' ? 'sample-transfer.pdf' : receipt.name,
      sampleReceipt: receipt === 'sample',
      events: [
        ...(previous?.events ?? []),
        {
          seq: (previous?.events?.length ?? 0) + 1,
          amount: value,
          action: previous ? 'resubmit' : 'submit',
          time: now(),
        },
      ],
    }
    if (receipt === 'sample') files.current.delete(next.id)
    else files.current.set(next.id, receipt)
    setRecords([next, ...records.filter((r) => r.id !== next.id)])
    retry(undefined)
    setOrderId(next.id)
  }
  function start(pack?: CreemProduct) {
    const next = sample(records.length + 1, 'pending', amount, pack)
    setRecords([next, ...records])
    setOrderId(next.id)
    close()
  }
  function resolveOrder(id: number, status: 'success' | 'failed', reason = '') {
    setRecords((items) => decide(items, id, status, reason))
  }
  function back() {
    setFinance(false)
    setOrderId(undefined)
    retry(undefined)
  }
  function resetDemo() {
    back()
    setReset(false)
    bumpReset((key) => key + 1)
    setMethod('transfer')
    setAmount(10)
    setPreset(10)
    files.current.clear()
    setRecords(initialOrders())
  }
  return (
    <div className='site-design-surface wallet-ui-trial wallet-center wallet-simulation px-4 pb-12'>
      <div className='wallet-page-content mx-auto flex w-full flex-col'>
        <div className='wallet-notice flex flex-wrap items-center justify-between gap-2'>
          <HomeReturnLink />
          <span className='order-last w-full lg:order-none lg:w-auto'>
            {t('Simulation only. No money will be charged.')} · USD
          </span>
          <div className='flex items-center gap-2'>
            <Button
              variant='ghost'
              size='icon'
              aria-label={t('Reset demo')}
              title={t('Reset demo')}
              onClick={() => setReset(true)}
            >
              <RotateCcw aria-hidden />
            </Button>
            <Button
              variant='outline'
              size='sm'
              onClick={() =>
                i18n.changeLanguage(
                  i18n.language.startsWith('zh') ? 'en' : 'zhCN'
                )
              }
            >
              {i18n.language.startsWith('zh') ? 'English' : '简体中文'}
            </Button>
          </div>
        </div>
        <ConfirmDialog
          open={reset}
          onOpenChange={setReset}
          title={t('Reset demo')}
          desc={t(
            'This clears the demo orders and restores the starting balance.'
          )}
          confirmText={t('Reset demo')}
          handleConfirm={resetDemo}
        />
        {volatile && (
          <p role='alert'>
            {t('Storage unavailable. Refresh will clear this demo.')}
          </p>
        )}
        {finance && (
          <FinancePreview
            orders={records}
            initialId={orderId}
            files={files.current}
            onDecide={resolveOrder}
            onView={(item) => {
              setOrderId(item.id)
              setFinance(false)
              setMethod('transfer')
            }}
            onBack={back}
          />
        )}
        {!finance && (
          <div className='wire-tools'>
            <span>{t('Demo workspace')}</span>
            <Button
              size='sm'
              variant='outline'
              onClick={() => setFinance(true)}
            >
              <ClipboardCheck aria-hidden />
              {t('Finance review')}
              <span className='wire-count'>{pending}</span>
            </Button>
          </div>
        )}
        {!finance && order && (
          <>
            {order.events && <TransferProgress status={order.status} />}
            <OrderReceipt
              result={order}
              pendingTitle={
                order.receiptName ? t('Transfer under review') : undefined
              }
              pendingDescription={
                order.receiptName
                  ? t(
                      'Your balance updates after the finance team confirms receipt.'
                    )
                  : undefined
              }
              extraDetail={
                order.receiptName && (
                  <>
                    <div>
                      <dt>{t('Transfer receipt')}</dt>
                      <dd>{order.receiptName}</dd>
                    </div>
                    {order.status === 'failed' && (
                      <div>
                        <dt>{t('Reason for return')}</dt>
                        <dd className='text-destructive'>
                          {order.events?.at(-1)?.reason}
                        </dd>
                      </div>
                    )}
                  </>
                )
              }
              cancelled={order.exited}
              onHistory={openHistory}
              onBack={back}
            />
            {order.events && order.status === 'failed' && (
              <Button
                className='mx-auto'
                onClick={() => {
                  setOrderId(undefined)
                  setMethod('transfer')
                  retry(order.id)
                }}
              >
                {t('Resubmit receipt')}
              </Button>
            )}
            {!order.events && order.status === 'pending' && (
              <div className='wallet-notice mx-auto flex flex-wrap items-center justify-center gap-2'>
                <Button
                  size='sm'
                  onClick={() => resolveOrder(order.id, 'success')}
                >
                  {t('Simulate confirmation')}
                </Button>
                <Button
                  size='sm'
                  variant='outline'
                  onClick={() => resolveOrder(order.id, 'failed')}
                >
                  {t('Simulate failure')}
                </Button>
                {!order.exited && (
                  <Button
                    size='sm'
                    variant='ghost'
                    onClick={() =>
                      setRecords(
                        records.map((item) =>
                          item.id === order.id
                            ? { ...item, exited: true }
                            : item
                        )
                      )
                    }
                  >
                    {t('Simulate leaving checkout')}
                  </Button>
                )}
              </div>
            )}
          </>
        )}
        {!finance && !order && (
          <>
            <WalletOverview onOpenBilling={openHistory} />
            <WalletStatsCard
              loading={false}
              user={{
                id: 1,
                username: 'demo',
                quota: unit * balance,
                used_quota: unit * 17.5,
                request_count: 2846,
                aff_quota: 0,
                aff_history_quota: 0,
                aff_count: 0,
                group: 'default',
              }}
            />
            <Tabs
              className='transfer-tabs'
              value={method}
              onValueChange={(v) => setMethod(String(v))}
            >
              <TabsList variant='line' aria-label={t('Payment Method')}>
                <TabsTrigger
                  value='transfer'
                  aria-label={t('Business transfer')}
                >
                  <Landmark aria-hidden />
                  <span>
                    {t('Business transfer')}
                    <small>{t('Submit a receipt for review')}</small>
                  </span>
                </TabsTrigger>
                <TabsTrigger value='online' aria-label={t('Online top-up')}>
                  <CreditCard aria-hidden />
                  <span>
                    {t('Online top-up')}
                    <small>Stripe · Creem</small>
                  </span>
                </TabsTrigger>
              </TabsList>
              <TabsContent value='transfer' keepMounted>
                <TransferProgress />
                {previous && (
                  <div className='text-destructive mx-4 flex flex-wrap items-center justify-between gap-2 text-sm'>
                    <p className='wrap-anywhere'>
                      {t('Reason for return')} ·{' '}
                      {previous.events?.at(-1)?.reason}
                    </p>
                    <Button
                      variant='outline'
                      size='sm'
                      onClick={() => retry(undefined)}
                    >
                      {t('Cancel')}
                    </Button>
                  </div>
                )}
                <TransferPreview
                  key={reference + resetKey}
                  previousAmount={previous?.amount}
                  balance={balance}
                  reference={reference}
                  onSubmit={submitTransfer}
                />
              </TabsContent>
              <TabsContent value='online' className='p-2 md:p-4'>
                <RechargeFormCard
                  showRedemptionSection={false}
                  topupInfo={{
                    enable_online_topup: false,
                    enable_stripe_topup: true,
                    enable_redemption: false,
                    pay_methods: [stripe],
                    min_topup: 1,
                    stripe_min_topup: 1,
                    amount_options: presets,
                    discount: {},
                  }}
                  presetAmounts={presets.map((value) => ({ value }))}
                  selectedPreset={preset}
                  onSelectPreset={(p) => {
                    setAmount(p.value)
                    setPreset(p.value)
                  }}
                  topupAmount={amount}
                  onTopupAmountChange={(n) => {
                    setAmount(n)
                    setPreset(null)
                  }}
                  paymentAmount={amount}
                  calculating={false}
                  onPaymentMethodSelect={() => setDialog('stripe')}
                  paymentLoading={null}
                  redemptionCode=''
                  onRedemptionCodeChange={() => {}}
                  onRedeem={() => {}}
                  redeeming={false}
                  priceRatio={1}
                  usdExchangeRate={1}
                  enableCreemTopup
                  creemProducts={[product]}
                  onCreemProductSelect={() => setDialog('creem')}
                />
              </TabsContent>
            </Tabs>
            <PaymentConfirmDialog
              preview
              open={dialog === 'stripe'}
              onOpenChange={close}
              onConfirm={() => start()}
              topupAmount={amount}
              paymentAmount={amount}
              paymentMethod={stripe}
              calculating={false}
              processing={false}
            />
            <CreemConfirmDialog
              preview
              open={dialog === 'creem'}
              onOpenChange={close}
              onConfirm={() => start(product)}
              product={product}
              processing={false}
            />
            {dialog === 'history' && (
              <BillingHistoryView
                open
                onOpenChange={close}
                onSelect={(r) => {
                  close()
                  setMethod(
                    r.payment_method === 'Business transfer'
                      ? 'transfer'
                      : 'online'
                  )
                  setOrderId(r.id)
                  retry(undefined)
                }}
                filters={
                  <OrderFilters
                    value={filters}
                    change={(value) => {
                      setFilters(value)
                      setPage(1)
                    }}
                  />
                }
                history={{
                  records: filtered.slice((page - 1) * size, page * size),
                  total: filtered.length,
                  page,
                  pageSize: size,
                  keyword,
                  loading: false,
                  completing: false,
                  isAdmin: false,
                  handlePageChange: setPage,
                  handlePageSizeChange: (n) => {
                    setSize(n)
                    setPage(1)
                  },
                  handleSearch: (k) => {
                    search(k)
                    setPage(1)
                  },
                  handleCompleteOrder: async () => false,
                  refresh: async () => {
                    setFilters(allOrders)
                    search('')
                    setPage(1)
                  },
                }}
              />
            )}
          </>
        )}
      </div>
    </div>
  )
}
