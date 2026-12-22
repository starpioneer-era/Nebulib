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
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, FileCheck2, Landmark, Paperclip, X } from 'lucide-react'
import { useRef } from 'react'
import { useForm, Controller, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

import {
  displayCredit,
  transferSchema,
  type TransferForm,
} from './lib/transfer-preview'

interface TransferProps {
  reference: string
  balance: number
  previousAmount?: number
  onSubmit: (amount: number, receipt: TransferForm['receipt']) => void
}
export function TransferPreview({
  reference,
  balance,
  previousAmount,
  onSubmit,
}: TransferProps) {
  const { t } = useTranslation()
  const {
    register,
    setValue,
    getValues,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TransferForm>({
    resolver: zodResolver(transferSchema),
    defaultValues: { amount: previousAmount?.toString() ?? '' },
  })
  const amountField = useWatch({ control, name: 'amount' })
  const valid = transferSchema.shape.amount.safeParse(amountField)
  const picker = useRef<HTMLInputElement>(null)
  const fields = [
    [t('Account holder'), 'Nebulib Demo Ltd.'],
    [t('Receiving bank'), 'Example Bank · Demo'],
    [t('Account number'), 'DEMO-USD-0000'],
    ['SWIFT / BIC', 'DEMO-ONLY'],
    [t('Transfer reference'), reference],
  ]
  const copy = fields.map(([label, value]) => `${label} — ${value}`).join('\n')
  return (
    <div className='transfer-grid'>
      <section className='transfer-bank' aria-labelledby='bank-title'>
        <div className='flex items-center justify-between gap-2'>
          <h2 id='bank-title'>{t('Bank details')}</h2>
          <CopyButton
            value={copy}
            size='sm'
            aria-label={t('Copy All')}
            className='text-primary'
          >
            {t('Copy All')}
          </CopyButton>
        </div>
        <p className='transfer-sub'>
          {t('Sample account only. Do not send money.')}
        </p>
        <Landmark
          className='transfer-watermark'
          strokeWidth={0.8}
          aria-hidden
        />
        <dl>
          {fields.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                <span>{value}</span>
                <CopyButton
                  aria-label={`${t('Copy')} ${label}`}
                  className='size-8'
                  iconClassName='size-3.5'
                  value={value}
                />
              </dd>
            </div>
          ))}
        </dl>
      </section>
      <form
        noValidate
        aria-labelledby='transfer-title'
        onSubmit={handleSubmit(({ amount, receipt }) =>
          onSubmit(Number(amount), receipt)
        )}
      >
        <h2 id='transfer-title'>{t('Report a transfer')}</h2>
        <p className='transfer-sub'>
          {t('Your balance updates after the finance team confirms receipt.')}
        </p>
        <label className='transfer-label' htmlFor='transfer-amount'>
          {t('Amount sent')}
        </label>
        <div className='relative'>
          <Input
            id='transfer-amount'
            placeholder='0.00'
            inputMode='decimal'
            autoComplete='off'
            aria-invalid={!!errors.amount}
            aria-describedby={errors.amount ? 'amount-error' : undefined}
            {...register('amount')}
          />
          <span className='transfer-unit'>USD</span>
        </div>
        {errors.amount && (
          <p className='transfer-error' role='alert' id='amount-error'>
            {t('Enter 0.01 to 9,999,999.99 USD.')}
          </p>
        )}
        {valid.success && (
          <div
            className='text-muted-foreground mt-2 flex flex-wrap justify-between gap-2 text-xs'
            aria-live='polite'
          >
            <span>
              {t('Expected credit')}{' '}
              <b className='text-primary'>
                {displayCredit(Number(valid.data))}
              </b>
            </span>
            <span>
              {t('Balance after approval')}{' '}
              <b className='text-foreground'>
                {displayCredit(balance + Number(valid.data))}
              </b>
            </span>
          </div>
        )}
        <Controller
          control={control}
          name='receipt'
          render={({ field, fieldState }) => {
            const selected = field.value
            const error = selected
              ? t('Choose a non-empty PDF, PNG or JPG up to 5 MB.')
              : t('Choose a receipt or use the sample.')
            return (
              <>
                <div className='transfer-label flex items-center justify-between gap-2'>
                  <label htmlFor='transfer-file'>{t('Transfer receipt')}</label>
                  {!selected && (
                    <button
                      type='button'
                      className='text-primary hover:underline'
                      onClick={() => {
                        if (!getValues('amount')) {
                          setValue('amount', '100', { shouldValidate: true })
                        }
                        field.onChange('sample')
                      }}
                    >
                      {t('Use sample receipt')}
                    </button>
                  )}
                </div>
                <div
                  className='transfer-file'
                  data-invalid={fieldState.invalid}
                >
                  <input
                    type='file'
                    id='transfer-file'
                    ref={picker}
                    className='sr-only'
                    tabIndex={-1}
                    accept='.pdf,.png,.jpg,.jpeg'
                    aria-describedby='receipt-hint'
                    aria-invalid={fieldState.invalid}
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) field.onChange(file)
                      e.target.value = ''
                    }}
                  />
                  <button
                    className='transfer-picker'
                    ref={field.ref}
                    aria-invalid={fieldState.invalid}
                    type='button'
                    onClick={() => picker.current?.click()}
                    aria-describedby='receipt-hint'
                  >
                    {selected ? (
                      <FileCheck2 aria-hidden size={18} />
                    ) : (
                      <Paperclip aria-hidden size={18} />
                    )}
                    <span>
                      {selected === 'sample'
                        ? 'sample-transfer.pdf'
                        : selected?.name || t('Choose a receipt')}
                    </span>
                  </button>
                  {selected ? (
                    <Button
                      type='button'
                      size='icon'
                      variant='ghost'
                      aria-label={t('Remove')}
                      onClick={() => field.onChange(null)}
                    >
                      <X />
                    </Button>
                  ) : (
                    <small>PDF / PNG / JPG · 5 MB</small>
                  )}
                </div>
                <p
                  id='receipt-hint'
                  role={fieldState.invalid ? 'alert' : undefined}
                  className={
                    fieldState.invalid ? 'transfer-error' : 'transfer-hint'
                  }
                >
                  {fieldState.invalid
                    ? error
                    : t(
                        'Demo only. Refresh keeps order details in this tab but clears attached files.'
                      )}
                </p>
              </>
            )
          }}
        />
        <Button
          className='transfer-submit'
          type='submit'
          disabled={isSubmitting}
        >
          {t('Submit for review')}
          <ArrowRight aria-hidden />
        </Button>
      </form>
    </div>
  )
}
