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
import type { ReactNode } from 'react'

import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

interface PanelWrapperProps {
  title: ReactNode
  description?: ReactNode
  loading?: boolean
  empty?: boolean
  emptyContent?: ReactNode
  className?: string
  contentClassName?: string
  headerActions?: ReactNode
  children?: ReactNode
}

function PanelHeader(props: {
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
}) {
  const heading = (
    <div className='flex min-w-0 flex-1 flex-col gap-1'>
      <div className='dashboard-panel-title text-sm font-semibold break-words'>
        {props.title}
      </div>
      {props.description != null && (
        <div className='text-muted-foreground mt-1 text-xs leading-relaxed break-words'>
          {props.description}
        </div>
      )}
    </div>
  )

  return (
    <div className='dashboard-panel-header border-b px-4 py-4 sm:px-5'>
      {props.actions != null ? (
        <div className='flex min-w-0 flex-wrap items-start justify-between gap-3'>
          {heading}
          {props.actions}
        </div>
      ) : (
        heading
      )}
    </div>
  )
}

export function PanelWrapper(props: PanelWrapperProps) {
  const frameClassName = cn(
    'dashboard-panel h-full min-w-0 overflow-hidden rounded-2xl border bg-card shadow-xs',
    props.className
  )

  let body: ReactNode
  if (props.loading) {
    body = (
      <div className='space-y-3 p-5'>
        <Skeleton className='h-5 w-3/4' />
        <Skeleton className='h-5 w-full' />
        <Skeleton className='h-5 w-1/2' />
      </div>
    )
  } else if (props.empty) {
    body = (
      <div className='space-y-3 px-4 py-4 text-sm sm:px-5'>
        {props.emptyContent}
      </div>
    )
  } else {
    body = (
      <div className={cn('p-4 sm:p-5', props.contentClassName)}>
        {props.children}
      </div>
    )
  }
  return (
    <div className={frameClassName}>
      <PanelHeader
        title={props.title}
        description={props.description}
        actions={props.headerActions}
      />
      {body}
    </div>
  )
}
