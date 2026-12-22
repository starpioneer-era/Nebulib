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
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterContextProvider,
} from '@tanstack/react-router'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createInstance } from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import { afterEach, expect, it } from 'vitest'

import en from '@/i18n/locales/en.json'
import zh from '@/i18n/locales/zh.json'

import { demoKey } from '../lib/transfer-preview'
import WalletPreview from '../wallet-preview'

afterEach(() => sessionStorage.removeItem(demoKey))

async function preview() {
  const i18n = createInstance()
  await i18n.use(initReactI18next).init({
    lng: 'en',
    fallbackLng: 'en',
    supportedLngs: ['en', 'zhCN'],
    resources: { en, zhCN: zh },
  })
  const user = userEvent.setup({ applyAccept: false })
  const router = createRouter({
    routeTree: createRootRoute(),
    history: createMemoryHistory({ initialEntries: ['/?preview=wallet'] }),
  })
  await router.load()
  render(
    <I18nextProvider i18n={i18n}>
      <RouterContextProvider router={router}>
        <WalletPreview />
      </RouterContextProvider>
    </I18nextProvider>
  )
  return user
}

it('offers a keyboard-accessible home link in both preview languages', async () => {
  const user = await preview()
  const home = screen.getByRole('link', { name: 'Back to Home' })
  expect(home).toHaveAttribute('href', '/')
  await user.tab()
  expect(home).toHaveFocus()
  await user.click(screen.getByRole('button', { name: '简体中文' }))
  expect(await screen.findByRole('link', { name: '返回主页' })).toHaveAttribute(
    'href',
    '/'
  )
})

it('keeps the transfer draft across keyboard tab and language changes', async () => {
  const user = await preview()
  const amount = screen.getByLabelText('Amount sent')
  await user.type(amount, '24.50')
  await user.click(screen.getByRole('tab', { name: 'Business transfer' }))
  await user.keyboard('{ArrowRight}{Enter}')
  expect(screen.getByRole('tab', { name: 'Online top-up' })).toHaveAttribute(
    'aria-selected',
    'true'
  )
  expect(amount).not.toBeVisible()
  await user.click(screen.getByRole('tab', { name: 'Business transfer' }))
  await user.click(screen.getByRole('button', { name: '简体中文' }))
  expect(await screen.findByLabelText('汇款金额')).toHaveValue('24.50')
  await user.click(screen.getByRole('button', { name: 'English' }))
  expect(await screen.findByLabelText('Amount sent')).toHaveValue('24.50')
})
it('blocks invalid amounts and missing or unsupported receipts', async () => {
  const user = await preview()
  const amount = screen.getByLabelText('Amount sent')
  await user.type(amount, '0.001')
  await user.click(screen.getByRole('button', { name: 'Submit for review' }))
  expect(
    await screen.findByText('Choose a receipt or use the sample.')
  ).toBeVisible()
  expect(amount).toHaveAttribute('aria-invalid', 'true')
  await user.upload(
    screen.getByLabelText('Transfer receipt'),
    new File(['text'], 'bad.txt', { type: 'text/plain' })
  )
  expect(
    await screen.findByText('Choose a non-empty PDF, PNG or JPG up to 5 MB.')
  ).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Remove' }))
  expect(screen.queryByText('bad.txt')).not.toBeInTheDocument()
})
it('keeps a submitted transfer pending until approved through history, then credits it once', async () => {
  const user = await preview()
  await user.type(screen.getByLabelText('Amount sent'), '25.33')
  await user.click(screen.getByRole('button', { name: 'Use sample receipt' }))
  await user.click(screen.getByRole('button', { name: 'Submit for review' }))
  expect(
    await screen.findByRole('heading', { name: 'Transfer under review' })
  ).toBeVisible()
  expect(screen.getByText('sample-transfer.pdf')).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Back to wallet' }))
  expect(screen.getByText(/32\.5/)).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Top-up history' }))
  const dialog = within(await screen.findByRole('dialog'))
  await user.click(dialog.getAllByRole('button', { name: 'View order' })[0])
  await screen.findByRole('heading', { name: 'Transfer under review' })
  expect(
    screen.queryByRole('button', { name: 'Approve transfer' })
  ).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: /Finance review/ }))
  await user.click(screen.getByRole('button', { name: 'Approve transfer' }))
  await user.click(
    await screen.findByRole('button', { name: 'Confirm approval' })
  )
  expect(await screen.findByText('Approved and credited')).toBeVisible()
  expect(
    screen.queryByRole('button', { name: 'Approve transfer' })
  ).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Back to wallet' }))
  expect(screen.getByText(/57\.83/)).toBeVisible()
})
it('keeps the balance unchanged after rejecting a local receipt', async () => {
  const user = await preview()
  await user.type(screen.getByLabelText('Amount sent'), '100')
  await user.upload(
    screen.getByLabelText('Transfer receipt'),
    new File(['demo'], 'wire.pdf', { type: 'application/pdf' })
  )
  await user.click(screen.getByRole('button', { name: 'Submit for review' }))
  expect(await screen.findByText('wire.pdf')).toBeVisible()
  await user.click(screen.getByRole('button', { name: /Finance review/ }))
  await user.click(
    screen.getByRole('button', { name: 'Return for correction' })
  )
  expect(
    await screen.findByRole('button', { name: 'Confirm return' })
  ).toBeDisabled()
  await user.type(
    screen.getByRole('textbox', { name: 'Reason for return' }),
    'Wrong amount'
  )
  await user.click(screen.getByRole('button', { name: 'Confirm return' }))
  await user.click(
    await screen.findByRole('button', { name: 'View in wallet' })
  )
  expect(await screen.findByText('Wrong amount')).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Resubmit receipt' }))
  expect(screen.getByLabelText('Amount sent')).toHaveValue('100')
  await user.click(screen.getByRole('button', { name: 'Use sample receipt' }))
  await user.click(screen.getByRole('button', { name: 'Submit for review' }))
  expect(await screen.findByText('WIRE-DEMO-0005')).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Back to wallet' }))
  expect(screen.getByText(/\$32\.5/)).toBeVisible()
})

it('retains approved transfers on refresh and resets only after confirmation', async () => {
  const user = await preview()
  await user.click(screen.getByRole('button', { name: 'Use sample receipt' }))
  expect(screen.getByText(/132\.5/)).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Submit for review' }))
  await screen.findByRole('heading', { name: 'Transfer under review' })
  await user.click(screen.getByRole('button', { name: /Finance review/ }))
  await user.click(screen.getByRole('button', { name: 'Approve transfer' }))
  await user.click(
    await screen.findByRole('button', { name: 'Confirm approval' })
  )
  await screen.findByText('Approved and credited')
  cleanup()
  const next = await preview()
  expect(screen.getByText(/132\.5/)).toBeVisible()
  await next.click(screen.getByRole('button', { name: 'Reset demo' }))
  await next.click(
    within(await screen.findByRole('alertdialog')).getByRole('button', {
      name: 'Reset demo',
    })
  )
  expect(screen.getByText(/32\.5/)).toBeVisible()
})

it('filters the history by payment method and status without affecting the balance', async () => {
  const user = await preview()
  await user.click(screen.getByRole('button', { name: 'Top-up history' }))
  const history = within(await screen.findByRole('dialog'))
  await user.selectOptions(
    history.getByRole('combobox', { name: 'All statuses' }),
    'pending'
  )
  expect(history.getAllByRole('button', { name: 'View order' })).toHaveLength(1)
  await user.selectOptions(
    history.getByRole('combobox', { name: 'All methods' }),
    'Business transfer'
  )
  expect(
    history.queryByRole('button', { name: 'View order' })
  ).not.toBeInTheDocument()
})
it('prevents approval if a local attachment is lost on refresh', async () => {
  const user = await preview()
  await user.type(screen.getByLabelText('Amount sent'), '16')
  await user.upload(
    screen.getByLabelText('Transfer receipt'),
    new File(['demo'], 'wire.pdf', { type: 'application/pdf' })
  )
  await user.click(screen.getByRole('button', { name: 'Submit for review' }))
  await screen.findByRole('heading', { name: 'Transfer under review' })
  cleanup()
  const next = await preview()
  await next.click(screen.getByRole('button', { name: /Finance review/ }))
  expect(
    screen.getByRole('button', { name: 'Approve transfer' })
  ).toBeDisabled()
  expect(
    screen.getByRole('button', { name: 'Return for correction' })
  ).toBeEnabled()
})
