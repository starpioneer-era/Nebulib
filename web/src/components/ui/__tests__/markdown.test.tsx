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
import { render } from '@testing-library/react'
import DOMPurify from 'dompurify'
import { expect, test, vi } from 'vitest'

import { Markdown } from '../markdown'

test.each([
  ['inline', 'Formula: $$\\frac{1}{2}$$.'],
  ['display', '$$\n\\frac{1}{2}\n$$'],
  ['fenced', '```math\n\\frac{1}{2}\n```'],
])('preserves MathML and visual output when rendering %s math', (_, source) => {
  const view = render(<Markdown>{source}</Markdown>)
  const math = view.getByRole('math', { hidden: true })

  expect(math.querySelector('mfrac')).not.toBeNull()
  expect(math.querySelector('annotation')).toHaveTextContent('\\frac{1}{2}')
  expect(view.container.querySelector('.katex-html')).toHaveAttribute(
    'aria-hidden',
    'true'
  )
})

test('does not load math resources when trust is inherited from a polluted prototype', () => {
  const originalTrust = Object.getOwnPropertyDescriptor(
    Object.prototype,
    'trust'
  )

  try {
    Object.defineProperty(Object.prototype, 'trust', {
      configurable: true,
      value: true,
      writable: true,
    })

    const view = render(
      <Markdown>
        {'$$\\includegraphics{https://example.com/untrusted.png}$$'}
      </Markdown>
    )

    expect(view.container.querySelector('img')).toBeNull()
    expect(view.container).toHaveTextContent('\\includegraphics')
  } finally {
    if (originalTrust) {
      Object.defineProperty(Object.prototype, 'trust', originalTrust)
    } else {
      Reflect.deleteProperty(Object.prototype, 'trust')
    }
  }
})

test('keeps documentation links in the reader while opening external references separately', () => {
  const view = render(
    <Markdown
      baseUrl='https://docs.newapi.pro/en/docs/guide'
      documentUrl='/docs?doc=guide'
    >
      {
        '## Request format\n\n[Section](#request-format)\n\n[Next](/docs?doc=api)\n\n[Upstream](https://docs.newapi.pro/en/docs/api)\n\n[Unsafe](javascript:alert(1))'
      }
    </Markdown>
  )
  expect(view.getByRole('heading', { name: 'Request format' })).toHaveAttribute(
    'id',
    'request-format'
  )
  const section = view.getByRole('link', { name: 'Section' })
  expect(section).toHaveAttribute(
    'href',
    `${window.location.origin}/docs?doc=guide#request-format`
  )
  expect(section).not.toHaveAttribute('target')
  expect(view.getByRole('link', { name: 'Next' })).toHaveAttribute(
    'href',
    `${window.location.origin}/docs?doc=api`
  )
  expect(view.getByRole('link', { name: 'Next' })).not.toHaveAttribute('target')
  expect(view.getByRole('link', { name: 'Upstream' })).toHaveAttribute(
    'target',
    '_blank'
  )
  expect(view.getByRole('link', { name: 'Upstream' })).toHaveAttribute(
    'rel',
    'noopener noreferrer'
  )
  expect(view.queryByRole('link', { name: 'Unsafe' })).toBeNull()
})

test('gives repeated Chinese document sections distinct anchors without changing ordinary Markdown', () => {
  const view = render(
    <Markdown documentUrl='/docs?doc=api'>
      {'## 请求参数\n\n## 请求参数'}
    </Markdown>
  )
  const sections = view.getAllByRole('heading', { name: '请求参数' })
  expect(sections[0]).toHaveAttribute('id', '请求参数')
  expect(sections[1]).toHaveAttribute('id', '请求参数-1')
  view.rerender(
    <Markdown>{'## Request\n\n[Reference](/docs?doc=api)'}</Markdown>
  )
  expect(view.getByRole('heading', { name: 'Request' })).not.toHaveAttribute(
    'id'
  )
  expect(view.getByRole('link', { name: 'Reference' })).toHaveAttribute(
    'target',
    '_blank'
  )
})

test('defers document images without changing their source, text or dimensions', () => {
  const source =
    '<img src="https://docs.newapi.pro/guide.png" alt="Setup steps" width="800" height="600">'
  const view = render(
    <Markdown documentUrl='/docs?doc=image-guide'>{source}</Markdown>
  )
  const picture = view.getByRole('img', { name: 'Setup steps' })
  expect(picture).toHaveAttribute('loading', 'lazy')
  expect(picture).toHaveAttribute('decoding', 'async')
  expect(picture).toHaveAttribute('src', 'https://docs.newapi.pro/guide.png')
  expect(picture).toHaveAttribute('width', '800')
  expect(picture).toHaveAttribute('height', '600')
  view.rerender(<Markdown>{source}</Markdown>)
  expect(view.getByRole('img')).not.toHaveAttribute('loading')
})

test('reuses a recently read document without repeating parsing and sanitization', () => {
  const sanitize = vi.spyOn(DOMPurify, 'sanitize')
  const source =
    '## Cached guide\n\n[Source](./reference)\n\n<script>bad()</script>'
  const first = render(
    <Markdown
      documentUrl='/docs?doc=cache-guide'
      baseUrl='https://docs.newapi.pro/en/docs/'
    >
      {source}
    </Markdown>
  )
  expect(first.getByRole('heading', { name: 'Cached guide' })).toBeVisible()
  expect(first.container.querySelector('script')).toBeNull()
  first.unmount()
  const second = render(
    <Markdown
      documentUrl='/docs?doc=cache-guide'
      baseUrl='https://docs.newapi.pro/en/docs/'
    >
      {source}
    </Markdown>
  )
  expect(second.getByRole('heading', { name: 'Cached guide' })).toBeVisible()
  expect(second.container.querySelector('script')).toBeNull()
  expect(second.getByRole('link', { name: 'Source' })).toHaveAttribute(
    'href',
    'https://docs.newapi.pro/en/docs/reference'
  )
  expect(sanitize).toHaveBeenCalledTimes(1)

  second.rerender(
    <Markdown
      documentUrl='/docs?doc=cache-guide'
      baseUrl='https://docs.newapi.pro/zh/docs/'
    >
      {source}
    </Markdown>
  )
  expect(second.getByRole('link', { name: 'Source' })).toHaveAttribute(
    'href',
    'https://docs.newapi.pro/zh/docs/reference'
  )
  second.rerender(
    <Markdown
      documentUrl='/docs?doc=cache-guide'
      baseUrl='https://docs.newapi.pro/zh/docs/'
    >
      ## Updated guide
    </Markdown>
  )
  expect(second.getByRole('heading', { name: 'Updated guide' })).toBeVisible()
  expect(second.queryByRole('heading', { name: 'Cached guide' })).toBeNull()
  expect(sanitize).toHaveBeenCalledTimes(3)
})

test('does not retain every document after browsing many articles', () => {
  const sanitize = vi.spyOn(DOMPurify, 'sanitize')
  const source = '## Evicted guide'
  const first = render(
    <Markdown documentUrl='/docs?doc=eviction-original'>{source}</Markdown>
  )
  first.unmount()
  for (let i = 0; i < 10; i++) {
    const other = render(
      <Markdown
        documentUrl={`/docs?doc=eviction-${i}`}
      >{`## Article ${i}`}</Markdown>
    )
    other.unmount()
  }
  sanitize.mockClear()
  const last = render(
    <Markdown documentUrl='/docs?doc=eviction-original'>{source}</Markdown>
  )
  expect(last.getByRole('heading', { name: 'Evicted guide' })).toBeVisible()
  expect(sanitize).toHaveBeenCalledTimes(1)
})
