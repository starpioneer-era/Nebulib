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
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { getCurrencyDisplay } from '@/lib/currency'

import { BillingHistoryView } from './components/dialogs/billing-history-dialog'
import { CreemConfirmDialog } from './components/dialogs/creem-confirm-dialog'
import { PaymentConfirmDialog } from './components/dialogs/payment-confirm-dialog'
import { RechargeFormCard } from './components/recharge-form-card'
import { WalletOverview } from './components/wallet-overview'
import { WalletStatsCard } from './components/wallet-stats-card'
import { OrderReceipt } from './order-result'
import type { TopupRecord, TopupStatus, CreemProduct } from './types'

import '@/styles/site-design.css'
import '@/styles/wallet-trial.css'
import '@/styles/wallet-center.css'

const presets = [5, 10, 50, 100]
const stripe = { name: 'Stripe', type: 'stripe' }
function sample(
  id: number,
  status: TopupStatus,
  amount: number,
  product?: CreemProduct
): TopupRecord {
  const now = Math.floor(Date.now() / 1000)
  return {
    id,
    status,
    user_id: 1,
    amount: product?.quota ?? amount,
    money: product?.price ?? amount,
    trade_no: `DEMO-${String(id).padStart(6, '0')}`,
    payment_method: product ? 'creem' : 'stripe',
    create_time: now - Math.max(0, 5 - id) * 3600,
  }
}
export default function WalletPreview() {
  const { t, i18n } = useTranslation()
  const unit = getCurrencyDisplay().config.quotaPerUnit
  const [amount, setAmount] = useState(10)
  const [preset, setPreset] = useState<number | null>(10)
  const [balance, setBalance] = useState(32.5)
  const [dialog, setDialog] = useState<'history' | 'stripe' | 'creem' | null>(
    null
  )
  const [order, setOrder] = useState<TopupRecord | null>(null)
  const [exitedOrder, setExitedOrder] = useState<string>()
  const [records, setRecords] = useState(() => [
    sample(4, 'pending', 10),
    sample(3, 'success', 50),
    sample(2, 'expired', 5),
    sample(1, 'failed', 100),
  ])
  const [keyword, search] = useState('')
  const [page, setPage] = useState(1)
  const [size, setSize] = useState(10)
  const filtered = records.filter((r) =>
    r.trade_no.toLowerCase().includes(keyword.trim().toLowerCase())
  )
  const product: CreemProduct = {
    name: 'Creem · USD 25',
    price: 25,
    quota: 25 * unit,
    currency: 'USD',
    productId: 'demo',
  }
  const close = () => setDialog(null)
  function openHistory() {
    setOrder(null)
    search('')
    setPage(1)
    setDialog('history')
  }
  function start(pack?: CreemProduct) {
    const next = sample(records.length + 1, 'pending', amount, pack)
    setRecords([next, ...records])
    setOrder(next)
    close()
  }
  function resolveOrder(status: 'success' | 'failed') {
    if (order?.status !== 'pending') return
    const next = {
      ...order,
      status,
      complete_time: Math.floor(Date.now() / 1000),
    }
    setRecords(records.map((r) => (r.id === next.id ? next : r)))
    setOrder(next)
    if (status === 'success') {
      setBalance(
        (value) =>
          value +
          (next.payment_method === 'creem' ? next.amount / unit : next.amount)
      )
    }
  }
  return (
    <div className='site-design-surface wallet-ui-trial wallet-center px-4 pb-12'>
      <div className='wallet-page-content mx-auto flex w-full flex-col'>
        <div className='wallet-notice flex flex-wrap items-center justify-between gap-2'>
          <span>{t('Simulation only. No money will be charged.')} · USD</span>
          <Button
            variant='outline'
            size='sm'
            onClick={() =>
              i18n.changeLanguage(i18n.language.startsWith('zh') ? 'en' : 'zh')
            }
          >
            {i18n.language.startsWith('zh') ? 'English' : '简体中文'}
          </Button>
        </div>
        {order ? (
          <>
            <OrderReceipt
              result={order}
              cancelled={exitedOrder === order.trade_no}
              onHistory={openHistory}
              onBack={() => setOrder(null)}
            />
            {order.status === 'pending' && (
              <div className='wallet-notice mx-auto flex flex-wrap items-center justify-center gap-2'>
                <Button size='sm' onClick={() => resolveOrder('success')}>
                  {t('Simulate confirmation')}
                </Button>
                <Button
                  size='sm'
                  variant='outline'
                  onClick={() => resolveOrder('failed')}
                >
                  {t('Simulate failure')}
                </Button>
                {exitedOrder !== order.trade_no && (
                  <Button
                    size='sm'
                    variant='ghost'
                    onClick={() => setExitedOrder(order.trade_no)}
                  >
                    {t('Simulate leaving checkout')}
                  </Button>
                )}
              </div>
            )}
          </>
        ) : (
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
                  setOrder(r)
                }}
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
