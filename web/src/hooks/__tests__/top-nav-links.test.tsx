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
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook } from '@testing-library/react'
import type { PropsWithChildren } from 'react'
import { afterEach, describe, expect, it } from 'vitest'

import { statusQueryOptions, type StatusData } from '@/lib/status-query'

import { useTopNavLinks } from '../use-top-nav-links'

let queryClient: QueryClient | undefined

afterEach(() => queryClient?.clear())

function renderLinks(docsEnabled: boolean, reference: string) {
  queryClient = new QueryClient({
    defaultOptions: { queries: { enabled: false, retry: false } },
  })
  queryClient.setQueryData<StatusData>(statusQueryOptions.queryKey, {
    docs_link: reference,
    HeaderNavModules: JSON.stringify({ docs: docsEnabled }),
  })
  const client = queryClient
  return renderHook(() => useTopNavLinks(), {
    wrapper: (props: PropsWithChildren) => (
      <QueryClientProvider client={client}>
        {props.children}
      </QueryClientProvider>
    ),
  })
}

describe('Documentation navigation', () => {
  it('opens the local guide when a separate API reference is configured', () => {
    const { result } = renderLinks(true, 'https://docs.example.com/api')
    expect(result.current.find((link) => link.title === 'Docs')).toEqual({
      title: 'Docs',
      href: '/docs',
    })
  })

  it('keeps the documentation header entry hidden when its module is disabled', () => {
    const { result } = renderLinks(false, 'https://docs.example.com/api')
    expect(result.current.find((link) => link.title === 'Docs')).toBeUndefined()
    expect(result.current.find((link) => link.title === 'Home')).toMatchObject({
      href: '/',
    })
  })
})
