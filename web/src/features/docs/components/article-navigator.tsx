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
import { ListTree, ChevronDown } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Progress } from '@/components/ui/progress'

// Use the renderer’s final (deduplicated) IDs, including translated headings.
export function ArticleNavigator({ content }: { content: string }) {
  const { t } = useTranslation()
  const bar = useRef<HTMLDivElement>(null)
  const [headings, setHeadings] = useState<HTMLElement[]>([])
  const [current, setCurrent] = useState(0)
  const [progress, setProgress] = useState(0)

  useLayoutEffect(() => {
    const article = bar.current?.closest('.docs-article')
    if (!article) return
    const sections = [
      ...article.querySelectorAll<HTMLElement>(
        '.docs-upstream-content :is(h2,h3)[id]'
      ),
    ].filter((el) => el.textContent?.trim() && !el.closest('details'))
    setHeadings(sections)
    if (sections.length < 2) return
    let frame = 0
    const measure = () => {
      frame = 0
      // Include the clearance below the sticky bar used by scroll-margin-top.
      const start = (bar.current?.getBoundingClientRect().bottom ?? 0) + 34
      const first = sections[0].getBoundingClientRect().top
      const end = article.getBoundingClientRect().bottom
      const span = end - first - Math.max(0, window.innerHeight - start)
      const ratio =
        span > 0 ? (start - first) / span : Number(end <= window.innerHeight)
      setProgress(Math.round(100 * Math.max(0, Math.min(1, ratio))))
      let lo = 0
      let hi = sections.length
      while (lo + 1 < hi) {
        const mid = Math.floor((lo + hi) / 2)
        if (sections[mid].getBoundingClientRect().top <= start) lo = mid
        else hi = mid
      }
      setCurrent(
        end <= window.innerHeight && span > 0 ? sections.length - 1 : lo
      )
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    schedule()
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(schedule)
        : null
    observer?.observe(article)
    window.addEventListener('scroll', schedule, {
      passive: true,
      capture: true,
    })
    window.addEventListener('resize', schedule)
    return () => {
      observer?.disconnect()
      window.removeEventListener('scroll', schedule, true)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
    }
  }, [content])
  return (
    <div ref={bar} className='article-jump'>
      {headings.length > 1 && (
        <>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type='button'
                  variant='ghost'
                  size='sm'
                  aria-label={t('On this page')}
                />
              }
            >
              <ListTree aria-hidden='true' />
              <span>{t('On this page')}</span>
              <span className='text-muted-foreground truncate font-normal'>
                {headings[current]?.textContent}
              </span>
              <ChevronDown aria-hidden='true' />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align='start'
              className='max-h-[min(50dvh,24rem)] w-80 max-w-[85vw] min-w-56'
            >
              {headings.map((section, index) => (
                <DropdownMenuItem
                  key={section.id}
                  className='aria-current:bg-accent h-auto wrap-anywhere'
                  render={
                    <Link
                      to='/docs'
                      search={(prev) => prev}
                      hash={section.id}
                      resetScroll={false}
                      aria-current={current === index ? 'location' : undefined}
                    />
                  }
                >
                  {section.textContent}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Progress value={progress} aria-label={t('Reading progress')} />
        </>
      )}
    </div>
  )
}
