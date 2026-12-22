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
import {
  ArrowLeft,
  Check,
  ClipboardCheck,
  FileText,
  Landmark,
  Search,
  X,
} from 'lucide-react'
import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'

import { ConfirmDialog } from '@/components/confirm-dialog'
import { EmptyState } from '@/components/empty-state'
import { StatusBadge } from '@/components/status-badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Textarea } from '@/components/ui/textarea'

import { formatTimestamp, getStatusConfig } from './lib/billing'
import {
  displayCredit,
  type DemoOrder,
  type Filters,
  matchesOrder,
  allOrders,
} from './lib/transfer-preview'

export function OrderFilters(props: {
  value: Filters
  change: (v: Filters) => void
  finance?: boolean
}) {
  const { t } = useTranslation()
  const select = (
    field: keyof Filters,
    label: string,
    options: string[],
    text: string[]
  ) => (
    <NativeSelect
      aria-label={label}
      className='w-full min-w-0 flex-1'
      value={props.value[field]}
      onChange={(e) =>
        props.change({ ...props.value, [field]: e.target.value })
      }
    >
      <NativeSelectOption value=''>{label}</NativeSelectOption>
      {options.map((v, i) => (
        <NativeSelectOption key={v} value={v}>
          {text[i]}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  )
  return (
    <div className='flex flex-wrap gap-2'>
      {select(
        'status',
        t('All statuses'),
        ['pending', 'success', 'failed', ...(props.finance ? [] : ['expired'])],
        [t('Pending'), t('Success'), t('Failed'), t('Expired')]
      )}
      {!props.finance &&
        select(
          'channel',
          t('All methods'),
          ['Business transfer', 'stripe', 'creem'],
          [t('Business transfer'), 'Stripe', 'Creem']
        )}
      {select(
        'period',
        t('All dates'),
        ['1', '7', '30'],
        [t('Last 24 hours'), t('Last 7 days'), t('Last 30 days')]
      )}
    </div>
  )
}
export function TransferProgress({ status }: { status?: DemoOrder['status'] }) {
  const { t } = useTranslation()
  const labels = [
    t('Submit receipt'),
    t('Finance review'),
    status === 'failed' ? t('Needs correction') : t('Balance credited'),
  ]
  let current = 0
  if (status) current = status === 'pending' ? 1 : 2
  return (
    <ol className='wire-steps' aria-label={t('Transfer progress')}>
      {labels.map((label, index) => (
        <li
          key={label}
          data-active={index <= current}
          aria-current={index === current ? 'step' : undefined}
        >
          <span>
            {index < current || status === 'success' ? (
              <Check size={14} aria-hidden />
            ) : (
              index + 1
            )}
          </span>
          {label}
        </li>
      ))}
    </ol>
  )
}

function Proof({ order, file }: { order: DemoOrder; file?: File }) {
  const { t } = useTranslation()
  const [url, setUrl] = useState('')
  useEffect(() => {
    if (!file) return
    const src = URL.createObjectURL(file)
    setUrl(src)
    return () => URL.revokeObjectURL(src)
  }, [file])
  return (
    <div className='wire-proof'>
      <p className='flex items-center gap-2 text-sm font-medium'>
        <FileText size={16} className='shrink-0' aria-hidden />
        {order.receiptName}
      </p>
      {order.sampleReceipt && (
        <div className='wire-slip'>
          <div className='text-primary flex items-center justify-between gap-2 text-xs font-semibold'>
            <Landmark aria-hidden size={18} />
            {t('Sample receipt')}
          </div>
          <strong className='my-2 block text-xl'>
            {displayCredit(order.money)}
          </strong>
          <p>Example Bank · Demo → Nebulib Demo Ltd.</p>
          <p className='mt-2 font-mono'>{order.trade_no}</p>
        </div>
      )}
      {!order.sampleReceipt && !file && order.status === 'pending' && (
        <p className='text-muted-foreground mt-2 text-sm'>
          {t(
            'Attachment cleared on refresh. Request a new receipt to continue.'
          )}
        </p>
      )}
      {file && url && (
        <div className='mt-3'>
          {file.type !== 'application/pdf' && (
            <img
              src={url}
              alt={t('Transfer receipt')}
              className='max-h-64 w-full object-contain'
            />
          )}
          <a
            href={url}
            download={
              file.type === 'application/pdf'
                ? 'receipt.pdf'
                : `receipt-image.${file.type === 'image/png' ? 'png' : 'jpg'}`
            }
            className='text-primary text-sm underline'
          >
            {t('Download local receipt')}
          </a>
        </div>
      )}
    </div>
  )
}

interface ReviewProps {
  order: DemoOrder
  file?: File
  onDecide: (id: number, status: 'success' | 'failed', reason: string) => void
  onView: (order: DemoOrder) => void
}
function Review(props: ReviewProps) {
  const { t } = useTranslation()
  const { order } = props
  const [action, setAction] = useState<'success' | 'failed' | null>(null)
  const [reason, setReason] = useState('')
  const reject = action === 'failed'
  const labels = {
    submit: t('Receipt submitted'),
    resubmit: t('Receipt resubmitted'),
    approve: t('Approved and credited'),
    reject: t('Returned for correction'),
  }
  return (
    <article className='wire-review'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <h2 className='font-mono text-base font-semibold'>{order.trade_no}</h2>
        <StatusBadge
          showDot
          label={t(getStatusConfig(order.status).label)}
          variant={getStatusConfig(order.status).variant}
        />
      </div>
      <div className='text-muted-foreground mt-4 text-sm'>
        {t('Amount sent')} · USD
      </div>
      <strong className='block text-3xl tracking-tight tabular-nums'>
        {displayCredit(order.money)}
      </strong>
      <Proof order={order} file={props.file} />
      <h3 className='mb-3 text-sm font-semibold'>{t('Activity log')}</h3>
      <ol className='space-y-2 text-sm'>
        {order.events?.map((entry) => (
          <li key={entry.seq}>
            <div className='flex flex-wrap items-center justify-between gap-1'>
              <span>
                {labels[entry.action]}{' '}
                {entry.amount && displayCredit(entry.amount)}
              </span>
              <span className='text-muted-foreground text-xs'>
                {formatTimestamp(entry.time)}
              </span>
            </div>
            {entry.reason && (
              <p className='text-muted-foreground mt-1'>{entry.reason}</p>
            )}
          </li>
        ))}
      </ol>
      <div className='mt-5 flex flex-wrap justify-end gap-2 border-t pt-4'>
        {order.status === 'pending' ? (
          <>
            <Button variant='outline' onClick={() => setAction('failed')}>
              <X aria-hidden />
              {t('Return for correction')}
            </Button>
            <Button
              disabled={!order.sampleReceipt && !props.file}
              onClick={() => setAction('success')}
            >
              <Check aria-hidden />
              {t('Approve transfer')}
            </Button>
          </>
        ) : (
          <Button onClick={() => props.onView(order)}>
            {t('View in wallet')}
          </Button>
        )}
      </div>
      <ConfirmDialog
        open={!!action}
        onOpenChange={(open) => {
          if (!open) setAction(null)
        }}
        destructive={reject}
        title={reject ? t('Return for correction') : t('Confirm credit')}
        desc={
          <span>
            {order.trade_no} · {displayCredit(order.money)}
            <br />
            {reject
              ? t('The user can correct this receipt and resubmit it.')
              : t('Only the demo balance will change.')}
          </span>
        }
        confirmText={reject ? t('Confirm return') : t('Confirm approval')}
        disabled={reject && !reason.trim()}
        handleConfirm={() => {
          if (action) {
            props.onDecide(order.id, action, reason)
            setAction(null)
          }
        }}
      >
        {reject && (
          <label className='space-y-2 text-sm'>
            {t('Reason for return')}
            <Textarea
              required
              maxLength={200}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </label>
        )}
      </ConfirmDialog>
    </article>
  )
}

export function FinancePreview(props: {
  orders: DemoOrder[]
  files: Map<number, File>
  initialId?: number
  onDecide: ReviewProps['onDecide']
  onView: ReviewProps['onView']
  onBack: () => void
}) {
  const { t } = useTranslation()
  const [selected, select] = useState(props.initialId)
  const [filters, setFilters] = useState(allOrders)
  const [query, search] = useState('')
  const transfers = props.orders.filter((o) => o.events)
  const list = transfers.filter((item) => matchesOrder(item, filters, query))
  const active =
    list.find((item) => item.id === selected) ??
    list.find((item) => item.status === 'pending') ??
    list[0]
  const pending = transfers.filter((o) => o.status === 'pending')
  return (
    <section className='wire-finance'>
      <div className='mb-5 flex flex-wrap items-center justify-between gap-3'>
        <div>
          <h1 className='text-2xl font-semibold tracking-tight'>
            {t('Finance review')}
          </h1>
          <p className='text-muted-foreground mt-1 text-sm'>
            {t('Match each receipt to its transfer reference and amount.')}
          </p>
        </div>
        <Button variant='outline' onClick={props.onBack}>
          <ArrowLeft aria-hidden />
          {t('Back to wallet')}
        </Button>
      </div>
      <div className='wire-board'>
        <div className='wire-queue'>
          <div className='mb-4 flex flex-wrap items-center justify-between gap-2 font-semibold'>
            <span>
              {t('Pending review')} · {pending.length}
            </span>
            <span className='text-primary'>
              {displayCredit(pending.reduce((n, o) => n + o.money, 0))}
            </span>
          </div>
          <div className='relative mb-2'>
            <Search
              className='text-muted-foreground absolute top-2.5 left-3'
              size={16}
              aria-hidden
            />
            <Input
              className='pl-9'
              aria-label={t('Order number')}
              placeholder={t('Search by order number...')}
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </div>
          <OrderFilters finance value={filters} change={setFilters} />
          <div className='wire-items'>
            {list.map((item) => (
              <Button
                variant='ghost'
                className='wire-item'
                key={item.id}
                aria-pressed={item === active}
                onClick={() => select(item.id)}
              >
                <span className='flex w-full flex-wrap justify-between gap-1'>
                  <span className='font-mono'>{item.trade_no}</span>
                  <b>{displayCredit(item.money)}</b>
                </span>
                <span className='text-muted-foreground flex w-full flex-wrap items-center justify-between gap-1 text-xs'>
                  {formatTimestamp(item.create_time)}
                  <StatusBadge
                    showDot
                    label={t(getStatusConfig(item.status).label)}
                    variant={getStatusConfig(item.status).variant}
                  />
                </span>
              </Button>
            ))}
          </div>
        </div>
        {active ? (
          <Review
            key={active.id}
            order={active}
            file={props.files.get(active.id)}
            onDecide={(id, status, reason) => {
              select(id)
              setFilters((old) => ({ ...old, status: '' }))
              props.onDecide(id, status, reason)
            }}
            onView={props.onView}
          />
        ) : (
          <EmptyState
            icon={ClipboardCheck}
            title={
              transfers.length
                ? t('No matching transfers')
                : t('No transfers yet')
            }
            description={
              transfers.length
                ? t('Try another reference or filter.')
                : t('Submit a sample receipt from the wallet to start.')
            }
          />
        )}
      </div>
    </section>
  )
}
