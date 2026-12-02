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
import { queryOptions } from '@tanstack/react-query'
import z from 'zod'

import { api } from '@/lib/api'

const pageSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().default(''),
  file: z
    .string()
    .regex(/^articles\/[a-zA-Z0-9_./-]+\.json$/)
    .refine((v) => !v.includes('..')),
  sourceUrl: z
    .string()
    .url()
    .refine((v) => new URL(v).origin === 'https://docs.newapi.pro'),
})

const indexSchema = z.object({
  revision: z.string(),
  repository: z.string(),
  license: z.string(),
  defaultId: z.string().default('index'),
  groups: z.array(
    z.object({ id: z.string(), title: z.string(), pages: z.array(pageSchema) })
  ),
})

export type UpstreamDocPage = z.infer<typeof pageSchema>
export type UpstreamDocIndex = z.infer<typeof indexSchema>
export type DocsLanguage = 'zh' | 'en'

export function docsLanguage(language: string): DocsLanguage {
  return language.toLowerCase().startsWith('zh') ? 'zh' : 'en'
}

export function upstreamIndexOptions(language: DocsLanguage) {
  return queryOptions({
    queryKey: ['upstream-docs', language],
    queryFn: async ({ signal }) => {
      const response = await api.get(`/docs-upstream/${language}/index.json`, {
        signal,
        skipAuthRefresh: true,
      })
      return indexSchema.parse(response.data)
    },
    staleTime: Infinity,
    retry: 1,
    meta: { errorToast: false },
  })
}

export function upstreamArticleOptions(
  language: DocsLanguage,
  page: UpstreamDocPage,
  revision: string
) {
  return queryOptions({
    queryKey: ['upstream-doc-article', language, revision, page.id],
    queryFn: async ({ signal }) => {
      const response = await api.get(
        `/docs-upstream/${language}/${page.file}`,
        { signal, skipAuthRefresh: true }
      )
      return z.object({ content: z.string().min(1) }).parse(response.data)
    },
    staleTime: Infinity,
    retry: 1,
    meta: { errorToast: false },
  })
}
