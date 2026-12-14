import { createFileRoute, useLocation } from '@tanstack/react-router'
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
import { lazy, Suspense } from 'react'

import { Home } from '@/features/home'

export const Route = createFileRoute('/')({
  component: Landing,
})

const WalletPreview = import.meta.env.DEV
  ? lazy(() => import('@/features/wallet/wallet-preview'))
  : null
function Landing() {
  const preview = useLocation({ select: (location) => location.searchStr })
  if (
    WalletPreview &&
    new URLSearchParams(preview).get('preview') === 'wallet'
  ) {
    return (
      <Suspense fallback={null}>
        <WalletPreview />
      </Suspense>
    )
  }
  return <Home />
}
