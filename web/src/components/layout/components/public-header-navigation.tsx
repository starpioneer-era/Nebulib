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
import { Link } from '@tanstack/react-router'
import { ChevronDown, Menu } from 'lucide-react'
import { useState, type MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

import type { TopNavLink } from '../types'

const PRIMARY_ROUTES = ['/', '/pricing', '/docs', '/dashboard']

function isCurrentDestination(pathname: string, href: string) {
  const destination = href.replace(/\/+$/, '') || '/'
  return (
    pathname === destination ||
    (destination !== '/' && pathname.startsWith(`${destination}/`))
  )
}

interface PublicHeaderLinksProps {
  links: TopNavLink[]
  pathname: string
  onLinkClick: (event: MouseEvent<HTMLAnchorElement>, link: TopNavLink) => void
}

export function PublicHeaderPrimaryLinks(props: PublicHeaderLinksProps) {
  const { t } = useTranslation()
  const primary = PRIMARY_ROUTES.flatMap((href) =>
    props.links.filter((link) => !link.external && link.href === href)
  )

  return primary.map((link) => {
    const isCurrent = isCurrentDestination(props.pathname, link.href)
    const label =
      link.href === '/pricing' && link.title === t('Model Square')
        ? t('Model marketplace')
        : t(link.title)
    return (
      <Link
        key={`${link.title}:${link.href}`}
        to={link.href}
        title={label}
        disabled={link.disabled}
        aria-current={isCurrent ? 'page' : undefined}
        onClick={(event) => props.onLinkClick(event, link)}
        className={cn(
          'site-primary-nav-link min-w-0 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors',
          isCurrent
            ? 'bg-primary/10 text-primary'
            : 'text-muted-foreground hover:text-foreground',
          link.disabled && 'pointer-events-none opacity-50'
        )}
      >
        {label}
      </Link>
    )
  })
}

interface PublicHeaderMenuProps extends PublicHeaderLinksProps {
  homeUrl: string
  mobile?: boolean
  showSignIn?: boolean
}

export function PublicHeaderMenu(props: PublicHeaderMenuProps) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const primary = PRIMARY_ROUTES.flatMap((href) =>
    props.links.filter((link) => !link.external && link.href === href)
  )
  const more = props.links.filter((link) => {
    if (!link.external && PRIMARY_ROUTES.includes(link.href)) return false
    return (
      link.href !== props.homeUrl ||
      link.external ||
      link.disabled ||
      link.requiresAuth
    )
  })
  const label = props.mobile ? t('Toggle navigation menu') : t('More')

  function renderMenuItem(link: TopNavLink) {
    const title =
      !link.external &&
      link.href === '/pricing' &&
      link.title === t('Model Square')
        ? t('Model marketplace')
        : t(link.title)
    const linkProps = {
      'aria-current': isCurrentDestination(props.pathname, link.href)
        ? ('page' as const)
        : undefined,
      onClick: (event: MouseEvent<HTMLAnchorElement>) => {
        props.onLinkClick(event, link)
        if (!link.disabled) setOpen(false)
      },
    }
    let renderLink
    if (!link.disabled) {
      renderLink = <Link to={link.href} {...linkProps} />
      if (link.external) {
        renderLink = (
          <a
            href={link.href}
            target='_blank'
            rel='noopener noreferrer'
            {...linkProps}
          />
        )
      }
    }
    return (
      <DropdownMenuItem
        key={`${link.title}:${link.href}`}
        disabled={link.disabled}
        className={cn('min-h-10 px-3 py-2', props.mobile && 'min-h-11')}
        render={renderLink}
      >
        {title}
      </DropdownMenuItem>
    )
  }

  if (!props.mobile && more.length === 0) return null

  return (
    <DropdownMenu modal={false} open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        render={
          <Button
            type='button'
            variant='ghost'
            size={props.mobile ? 'icon' : 'sm'}
            className={props.mobile ? 'size-9' : 'h-9 gap-1 px-3'}
            aria-label={label}
          />
        }
      >
        {props.mobile ? (
          <Menu aria-hidden='true' />
        ) : (
          <>
            {label}
            <ChevronDown aria-hidden='true' />
          </>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align='end'
        aria-label={label}
        className={cn('w-56 max-w-[calc(100vw-2rem)]', props.mobile && 'w-72')}
      >
        {props.mobile && primary.length > 0 && (
          <DropdownMenuGroup>{primary.map(renderMenuItem)}</DropdownMenuGroup>
        )}
        {more.length > 0 && (
          <>
            {props.mobile && primary.length > 0 && <DropdownMenuSeparator />}
            <DropdownMenuGroup>
              {props.mobile && (
                <DropdownMenuLabel>{t('More')}</DropdownMenuLabel>
              )}
              {more.map(renderMenuItem)}
            </DropdownMenuGroup>
          </>
        )}
        {props.mobile && props.showSignIn && (
          <>
            {(primary.length > 0 || more.length > 0) && (
              <DropdownMenuSeparator />
            )}
            <DropdownMenuItem
              className='min-h-11 px-3 py-2 font-medium'
              render={<Link to='/sign-in' onClick={() => setOpen(false)} />}
            >
              {t('Sign in')}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
