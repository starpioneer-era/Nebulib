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
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { gunzipSync } from 'node:zlib'

export const REVISION = '7a51d8d6aa72f15f9fff8d1eb46e83d2a88075e2'
const REPOSITORY = 'https://github.com/QuantumNous/new-api-docs-v1'
const ORIGIN = 'https://docs.newapi.pro'

// Read the archive in memory. Never extract upstream paths into the filesystem.
export function readTarGzip(archive) {
  const tar = gunzipSync(archive)
  const files = new Map()
  let nextPath
  for (let at = 0; at + 512 <= tar.length;) {
    const header = tar.subarray(at, at + 512)
    if (header.every((v) => v === 0)) break
    const field = (start, end) =>
      header.subarray(start, end).toString('utf8').split('\u0000')[0]
    const size = Number.parseInt(field(124, 136).trim(), 8) || 0
    if (
      !Number.isSafeInteger(size) ||
      size < 0 ||
      at + 512 + size > tar.length
    ) {
      throw new Error('Invalid upstream tar size')
    }
    const type = field(156, 157)
    const prefix = field(345, 500)
    const name = nextPath || [prefix, field(0, 100)].filter(Boolean).join('/')
    const data = tar.subarray(at + 512, at + 512 + size)
    at += 512 + Math.ceil(size / 512) * 512
    if (type === 'x') {
      const pax = data.toString('utf8')
      nextPath = pax.match(/(?:^|\n)\d+ path=(.+)/)?.[1]
      continue
    }
    if (type === 'L') {
      nextPath = data.toString('utf8').split('\u0000')[0]
      continue
    }
    nextPath = undefined
    if (type !== '0' && type !== '') continue
    const relative = name.slice(name.indexOf('/') + 1)
    if (
      !relative ||
      relative.startsWith('/') ||
      relative.split('/').includes('..')
    ) {
      throw new Error('Unsafe upstream archive path')
    }
    files.set(relative, data)
  }
  return files
}

export function frontMatter(source) {
  source = source.replace(/^\uFEFF/, '')
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/)
  if (!match) return { body: source, title: '', description: '' }
  const scalar = (key) => {
    const value =
      match[1].match(new RegExp(`^${key}:\\s*(.*)$`, 'm'))?.[1]?.trim() || ''
    if (/^[|>][-+]?/.test(value)) {
      const block =
        match[1].match(
          new RegExp(`^${key}:.*\\n((?:[ \\t]+.*(?:\\n|$))+)`, 'm')
        )?.[1] || ''
      return block
        .split('\n')
        .map((line) => line.trim())
        .join(' ')
        .trim()
    }
    if (value.startsWith('"')) {
      try {
        return JSON.parse(value)
      } catch {
        return value.slice(1, -1)
      }
    }
    return value.startsWith("'")
      ? value.slice(1, -1).replaceAll("''", "'")
      : value
  }
  return {
    title: scalar('title'),
    description: scalar('description'),
    body: source.slice(match[0].length),
  }
}

// MDX attributes are parsed as literals; no JS evaluation or MDX execution.
export function literalAttribute(tag, name) {
  const match = new RegExp(`\\b${name}\\s*=\\s*`).exec(tag)
  if (!match) return undefined
  const start = match.index + match[0].length
  if (tag[start] === '"' || tag[start] === "'") {
    const quote = tag[start]
    let end = start + 1
    while (end < tag.length && (tag[end] !== quote || tag[end - 1] === '\\')) {
      end++
    }
    return tag.slice(start + 1, end)
  }
  if (tag[start] !== '{') return undefined
  let depth = 1,
    quote = '',
    end = start + 1
  for (; end < tag.length && depth; end++) {
    const char = tag[end]
    if (quote) {
      if (char === quote && tag[end - 1] !== '\\') quote = ''
      continue
    }
    if (char === '"' || char === "'") {
      quote = char
      continue
    }
    if (char === '{') depth++
    if (char === '}') depth--
  }
  try {
    return JSON.parse(tag.slice(start + 1, end - 1))
  } catch {
    return undefined
  }
}

export function mapDocumentUrl(raw, context, image = false) {
  if (!raw || /^(?:data:|mailto:|tel:)/i.test(raw)) return raw
  if (context.externalUrls?.has(raw)) return raw
  if (!image && raw.startsWith('/docs?doc=')) return raw
  if (/^(?:javascript|vbscript):/i.test(raw)) return '#'
  if (raw.startsWith('#')) return raw
  let target
  try {
    target = new URL(raw, `${context.sourceUrl}/`)
  } catch {
    return raw
  }
  const match = target.pathname.match(/^\/(zh|en)\/docs(?:\/(.*))?$/)
  if (
    !image &&
    ['docs.newapi.pro', 'docs.newapi.ai'].includes(target.hostname) &&
    match
  ) {
    let id =
      decodeURIComponent(match[2] || '')
        .replace(/\.mdx?$/, '')
        .replace(/\/$/, '') || 'index'
    id = id.replace(/\/index$/, '')
    if (context.ids.has(id)) {
      return `/docs?doc=${encodeURIComponent(id)}${target.hash}`
    }
  }
  if (
    !image &&
    !raw.startsWith('/') &&
    !/^[a-z]+:/i.test(raw) &&
    /\.mdx?(?:#|$)/.test(raw)
  ) {
    const relative = path.posix.normalize(
      path.posix.join(path.posix.dirname(context.relative), raw.split('#')[0])
    )
    const id =
      relative.replace(/\.mdx?$/, '').replace(/\/index$/, '') || 'index'
    if (context.ids.has(id)) {
      return `/docs?doc=${encodeURIComponent(id)}${target.hash}`
    }
  }
  return target.href
}

function cell(value) {
  return String(value ?? '')
    .replaceAll('|', '\\|')
    .replaceAll('\n', '<br>')
}
function jsonBlock(value) {
  return `\n\`\`\`json\n${JSON.stringify(value, null, 2)}\n\`\`\`\n`
}

function resolveSchema(document, item) {
  if (!item?.$ref?.startsWith('#/')) return item
  const resolved = item.$ref
    .slice(2)
    .split('/')
    .reduce(
      (value, key) => value?.[key.replaceAll('~1', '/').replaceAll('~0', '~')],
      document
    )
  return resolved || item
}

export function renderSchemaTable(input, document, lang) {
  const zh = lang === 'zh'
  const rows = []
  const visit = (raw, prefix, depth) => {
    if (depth > 3) return
    const schema = resolveSchema(document, raw) || {}
    const variants = schema.allOf || schema.oneOf || schema.anyOf
    if (variants?.length && !schema.properties) {
      for (const variant of variants) visit(variant, prefix, depth + 1)
      return
    }
    if (schema.type === 'array' && schema.items) {
      if (depth < 2) visit(schema.items, `${prefix}[]`, depth + 1)
      return
    }
    for (const [name, property] of Object.entries(schema.properties || {})) {
      const value = resolveSchema(document, property) || {}
      const field = prefix ? `${prefix}.${name}` : name
      let type = value.type
      if (Array.isArray(type)) type = type.join(' | ')
      if (!type && value.properties) type = 'object'
      if (!type && value.items) type = 'array'
      if (!type && (value.oneOf || value.anyOf)) {
        type = [
          ...new Set(
            (value.oneOf || value.anyOf).map((part) => {
              const item = resolveSchema(document, part) || {}
              return item.type || (item.properties && 'object') || '—'
            })
          ),
        ].join(' | ')
      }
      if (!type) type = '—'
      let required = zh ? '否' : 'No'
      if (schema.required?.includes(name)) required = zh ? '是' : 'Yes'
      rows.push(
        `| \`${cell(field)}\` | ${cell(type)} | ${required} | ${cell(value.description || property.description || '')} |`
      )
      if (depth < 2 && (value.properties || value.items)) {
        visit(value, field, depth + 1)
      }
    }
  }
  visit(input, '', 0)
  if (!rows.length) return ''
  const heading = zh
    ? '| 字段 | 类型 | 必填 | 说明 |'
    : '| Field | Type | Required | Description |'
  return `${heading}\n| --- | --- | --- | --- |\n${[...new Set(rows)].join('\n')}\n`
}

function schemaDetails(title, schema) {
  return `\n<details>\n<summary>${title}</summary>\n${jsonBlock(schema)}\n</details>\n`
}

export function renderApi(document, operations, lang, existingText = '') {
  const zh = lang === 'zh'
  const parts = []
  const resolve = (item) => resolveSchema(document, item)
  for (const entry of operations) {
    const item = document.paths?.[entry.path]
    const operation = item?.[entry.method.toLowerCase()]
    if (!operation) {
      throw new Error(
        `Missing OpenAPI operation: ${entry.method} ${entry.path}`
      )
    }
    parts.push(`## ${entry.method.toUpperCase()} ${entry.path}\n`)
    if (operation.summary && !existingText.includes(operation.summary.trim())) {
      parts.push(`${operation.summary}\n`)
    }
    if (
      operation.description &&
      !existingText.includes(operation.description.trim())
    ) {
      parts.push(`${operation.description}\n`)
    }
    if (operation.deprecated) {
      parts.push(
        zh
          ? '> 此接口在原版规范中标为已弃用。\n'
          : '> This operation is deprecated in the upstream specification.\n'
      )
    }
    const parameters = [
      ...(item.parameters || []),
      ...(operation.parameters || []),
    ].map(resolve)
    if (parameters.length) {
      parts.push(
        zh
          ? '### 请求参数\n\n| 名称 | 位置 | 必填 | 说明 |\n| --- | --- | --- | --- |'
          : '### Parameters\n\n| Name | In | Required | Description |\n| --- | --- | --- | --- |'
      )
      for (const param of parameters) {
        let required = zh ? '否' : 'No'
        if (param.required) required = zh ? '是' : 'Yes'
        parts.push(
          `| ${cell(param.name)} | ${cell(param.in)} | ${required} | ${cell(param.description)} |`
        )
      }
      parts.push(
        schemaDetails(
          zh ? '查看完整参数定义' : 'View complete parameter definitions',
          parameters
        )
      )
    }
    if (operation.requestBody) {
      parts.push(zh ? '### 请求体\n' : '### Request body\n')
      const request = resolve(operation.requestBody)
      if (request.description) parts.push(request.description)
      for (const [mediaType, media] of Object.entries(request.content || {})) {
        parts.push(`#### ${mediaType}\n`)
        parts.push(renderSchemaTable(media.schema, document, lang))
        if (media.example !== undefined) {
          parts.push(
            `${zh ? '请求示例' : 'Request example'}\n${jsonBlock(media.example)}`
          )
        }
      }
      parts.push(
        schemaDetails(
          zh ? '查看完整请求体定义' : 'View complete request body definition',
          request
        )
      )
    }
    if (operation.responses) {
      parts.push(zh ? '### 响应\n' : '### Responses\n')
      for (const [status, value] of Object.entries(operation.responses)) {
        const response = resolve(value)
        parts.push(`#### ${status}\n\n${response.description || ''}\n`)
        for (const [mediaType, media] of Object.entries(
          response.content || {}
        )) {
          parts.push(`**${mediaType}**\n`)
          parts.push(renderSchemaTable(media.schema, document, lang))
          if (media.example !== undefined) {
            parts.push(
              `${zh ? '响应示例' : 'Response example'}\n${jsonBlock(media.example)}`
            )
          }
        }
        parts.push(
          schemaDetails(
            zh
              ? `查看 ${status} 完整响应定义`
              : `View complete ${status} response definition`,
            response
          )
        )
      }
    }
  }
  // The complete definition retains $ref targets, security schemes, examples,
  // extensions and other fields that a summary/table cannot express faithfully.
  parts.push(
    zh
      ? '<details>\n<summary>完整 OpenAPI 定义</summary>\n\n以下为此接口的原版规范，包含引用的结构、鉴权声明与示例。\n'
      : '<details>\n<summary>Complete OpenAPI definition</summary>\n\nThe upstream definition below includes referenced schemas, security declarations, and examples.\n'
  )
  parts.push(jsonBlock(document))
  parts.push('\n</details>\n')
  return parts.join('\n')
}

export function normalizeProseWhitespace(source) {
  let fence = ''
  let preformattedDepth = 0
  return source
    .split('\n')
    .map((line) => {
      const delimiter = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line)
      if (fence) {
        if (
          delimiter &&
          delimiter[1][0] === fence[0] &&
          delimiter[1].length >= fence.length &&
          !delimiter[2].trim()
        ) {
          fence = ''
        }
        return line
      }
      if (delimiter && !preformattedDepth) {
        fence = delimiter[1]
        return line
      }
      const htmlTags = [...line.matchAll(/<\/?(?:pre|code)\b[^>]*>/gi)]
      const preformatted = preformattedDepth > 0 || htmlTags.length > 0
      for (const tag of htmlTags) {
        preformattedDepth += tag[0].startsWith('</') ? -1 : 1
        preformattedDepth = Math.max(0, preformattedDepth)
      }
      if (preformatted || /^(?: {4}|\t)/.test(line)) return line
      // Preserve ordinary layout padding and Markdown's two-space hard break.
      // A few upstream prose lines contain >60k trailing spaces; feeding these
      // into the inline parser makes otherwise short documents stall rendering.
      return line.replace(/[ \t]{256,}(\r?)$/, '  $1')
    })
    .join('\n')
}

export function convertMdx(source, context) {
  const info = frontMatter(source)
  const fences = []
  let body = normalizeProseWhitespace(info.body).replaceAll(
    /^([ \t]*)(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1\2[ \t]*$/gm,
    (code) => {
      fences.push(code)
      return `DOCS_CODE_FENCE_${fences.length - 1}_END`
    }
  )
  body = body
    .replaceAll(/(`+)([^\n]*?)\1(?!`)/g, (code) => {
      fences.push(code)
      return `DOCS_CODE_FENCE_${fences.length - 1}_END`
    })
    .replaceAll(/^import[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
    .replaceAll(/\{\/\*[\s\S]*?\*\/\}/g, '')
    .replaceAll(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
  const notes = []
  let converted = '',
    cursor = 0
  const opening = /<\/?[A-Za-z][A-Za-z0-9_.:-]*(?=[\s/>])/g
  for (let match; (match = opening.exec(body));) {
    converted += body.slice(cursor, match.index)
    let end = opening.lastIndex,
      quote = '',
      depth = 0
    for (; end < body.length; end++) {
      const char = body[end]
      if (quote) {
        if (char === quote && body[end - 1] !== '\\') quote = ''
        continue
      }
      if (char === '"' || char === "'") {
        quote = char
        continue
      }
      if (char === '{') depth++
      if (char === '}') depth--
      if (char === '>' && depth === 0) break
    }
    if (end === body.length) {
      converted += body.slice(match.index)
      cursor = end
      break
    }
    const tag = body.slice(match.index, end + 1)
    const name = tag.match(/^<\/?([\w.:-]+)/)[1]
    const closing = tag.startsWith('</')
    let replacement = ''
    if (name === 'APIPage' && !closing) {
      const docPath = literalAttribute(tag, 'document')
      const operations = literalAttribute(tag, 'operations')
      if (
        typeof docPath !== 'string' ||
        !Array.isArray(operations) ||
        !context.files.has(docPath)
      ) {
        throw new Error(`Unsupported APIPage in ${context.relative}`)
      }
      replacement = `\n${renderApi(
        JSON.parse(context.files.get(docPath).toString('utf8')),
        operations,
        context.lang,
        `${info.title}\n${info.body}`
      )}\n`
    } else if (name === 'Card' && !closing) {
      const title = literalAttribute(tag, 'title') || ''
      const description = literalAttribute(tag, 'description') || ''
      const href = literalAttribute(tag, 'href')
      replacement = `\n- **${href ? `[${title}](${mapDocumentUrl(href, context)})` : title}**${description ? ` — ${description}` : ''}\n`
    } else if (name === 'Callout') {
      replacement = closing
        ? '\n\n'
        : `\n\n**${literalAttribute(tag, 'title') || (context.lang === 'zh' ? '提示' : 'Note')}**\n\n`
    } else if (name === 'Accordion') {
      replacement = closing
        ? '\n\n'
        : `\n\n### ${literalAttribute(tag, 'title') || ''}\n\n`
    } else if (['Cards', 'Accordions', 'Steps', 'Step', 'div'].includes(name)) {
      replacement = '\n\n'
    } else if (name === 'OfficialPluginLinks' && !closing) {
      replacement =
        context.lang === 'zh'
          ? '\n[打开官网插件市场](https://www.newapi.pro/plugins)\n\n官方市场源地址：`https://www.newapi.pro/api/v1/plugins/index.json`\n'
          : '\n[Open the official plugin marketplace](https://www.newapi.pro/plugins)\n\nOfficial market index: `https://www.newapi.pro/api/v1/plugins/index.json`\n'
    } else if (name === 'CommunityQuiz' && !closing) {
      const note =
        context.lang === 'zh'
          ? '社区问卷需要在原版文档站点完成。'
          : 'Complete the community questionnaire on the original documentation site.'
      notes.push(note)
      context.externalUrls ||= new Set()
      context.externalUrls.add(context.sourceUrl)
      replacement = `\n> ${note}\n\n[${context.lang === 'zh' ? '打开原版社区问卷' : 'Open the original community questionnaire'}](${context.sourceUrl})\n`
    } else if (name === 'video' && !closing) {
      const href = mapDocumentUrl(
        literalAttribute(tag, 'src') || '',
        context,
        true
      )
      replacement = `\n[${context.lang === 'zh' ? '观看原版演示视频' : 'Watch the original demonstration video'}](${href})\n`
    } else if (name === 'img' && !closing) {
      replacement = `![${literalAttribute(tag, 'alt') || ''}](${mapDocumentUrl(literalAttribute(tag, 'src') || '', context, true)})`
    } else if (name === 'a') {
      // Convert HTML links to Markdown, preserving the label until its close tag.
      replacement = closing ? `](${context.pendingLink || '#'})` : '['
      if (!closing) {
        context.pendingLink = mapDocumentUrl(
          literalAttribute(tag, 'href') || '',
          context
        )
      } else context.pendingLink = undefined
    } else if (/^[A-Z]/.test(name)) {
      // Literal placeholders such as <ServerAddress> are documentation text.
      if (/^<\/?\w+>$/.test(tag)) {
        replacement = `&lt;${tag.slice(1, -1)}&gt;`
      } else {
        throw new Error(`Unknown MDX component ${name} in ${context.relative}`)
      }
    } else {
      // Preserve passive semantic HTML only, stripping all attributes.
      const allowed = new Set([
        'table',
        'thead',
        'tbody',
        'tr',
        'td',
        'th',
        'details',
        'summary',
        'br',
        'p',
        'strong',
        'b',
        'em',
        'i',
        'ul',
        'ol',
        'li',
        'span',
        'code',
        'pre',
        'hr',
        'sup',
        'sub',
        'blockquote',
      ])
      replacement = allowed.has(name) ? `<${closing ? '/' : ''}${name}>` : ''
    }
    converted += replacement
    cursor = end + 1
    opening.lastIndex = cursor
  }
  body = converted + body.slice(cursor)
  // API definitions added above are code too: preserve their original strings
  // while rewriting links in prose, just as for upstream fenced examples.
  body = body.replaceAll(
    /^([ \t]*)(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1\2[ \t]*$/gm,
    (code) => {
      fences.push(code)
      return `DOCS_CODE_FENCE_${fences.length - 1}_END`
    }
  )
  body = body
    .replaceAll(
      /(!?\[[^\]\n]*\])\(([^\s)]+)(?:\s+"[^"]*")?\)/g,
      (_all, label, href) =>
        `${label}(${mapDocumentUrl(href, context, label.startsWith('!'))})`
    )
    .replace(/^#\s+(.+)\n/, (all, title) =>
      title.trim() === info.title ? '' : all
    )
    .replaceAll(/\n{3,}/g, '\n\n')
    .replaceAll(
      /DOCS_CODE_FENCE_(\d+)_END/g,
      (_all, number) => fences[Number(number)]
    )
    .trim()
  return {
    title: info.title,
    description: info.description,
    content: `${body}\n`,
    notes,
  }
}

export async function generateSnapshot(files, output) {
  const report = { revision: REVISION, locales: {}, notes: [] }
  await fs.mkdir(output, { recursive: true })
  const license = files.get('LICENSE')?.toString('utf8')
  if (
    !license?.includes('CC0 1.0 Universal') ||
    !license.includes('MIT License')
  ) {
    throw new Error('Upstream license did not match expected dual license')
  }
  await fs.writeFile(path.join(output, 'UPSTREAM-LICENSE.txt'), license)
  await fs.writeFile(
    path.join(output, 'NOTICE.txt'),
    `Documentation snapshot from ${REPOSITORY}\nRevision: ${REVISION}\nDocumentation content: CC0 1.0 Universal. OpenAPI definitions: upstream dual-license notice preserved.\nMDX layout components are converted to static Markdown, API operations retain their complete OpenAPI definition.\nInteractive community questionnaires remain linked to the original site. Trademarks/logos are not imported.\nImages are loaded from the original documentation origin. This is a fixed snapshot, not a live mirror.\n`
  )
  for (const lang of ['zh', 'en']) {
    const prefix = `content/docs/${lang}/`
    const entries = [...files.keys()]
      .filter((name) => name.startsWith(prefix) && name.endsWith('.mdx'))
      .map((name) => ({ name, relative: name.slice(prefix.length) }))
    const pageId = (relative) =>
      relative.replace(/\.mdx$/, '').replace(/\/index$/, '') || 'index'
    const ids = new Set(entries.map((item) => pageId(item.relative)))
    const metas = new Map(
      [...files.keys()]
        .filter(
          (name) => name.startsWith(prefix) && name.endsWith('/meta.json')
        )
        .map((name) => [
          name.slice(prefix.length, -'/meta.json'.length),
          JSON.parse(files.get(name).toString('utf8')),
        ])
    )
    const rootMeta = JSON.parse(
      files.get(`${prefix}meta.json`).toString('utf8')
    )
    const ordered = []
    const visited = new Set()
    const walk = (directory) => {
      if (visited.has(directory)) return
      visited.add(directory)
      const meta = directory ? metas.get(directory) : rootMeta
      for (const name of meta?.pages || []) {
        if (typeof name !== 'string' || /^---|^!|^\[/.test(name)) continue
        const rel = path.posix.normalize(path.posix.join(directory, name))
        if (files.has(`${prefix + rel}.mdx`)) ordered.push(`${rel}.mdx`)
        else if (name === '...') continue
        else walk(rel)
      }
      for (const entry of entries.filter(
        (v) => path.posix.dirname(v.relative) === (directory || '.')
      )) {
        ordered.push(entry.relative)
      }
      for (const dir of metas.keys()) {
        if (path.posix.dirname(dir) === (directory || '.')) walk(dir)
      }
    }
    walk('')
    const sorted = [
      ...new Set([
        'index.mdx',
        ...ordered,
        ...entries.map((v) => v.relative).sort(),
      ]),
    ].filter((rel) => files.has(prefix + rel))
    const groups = new Map()
    let apiCount = 0
    for (const relative of sorted) {
      const id = pageId(relative)
      if (id.startsWith('/') || id.split('/').includes('..')) {
        throw new Error(`Unsafe document id: ${id}`)
      }
      const sourceUrl = `${ORIGIN}/${lang}/docs${id === 'index' ? '' : `/${id}`}`
      const source = files.get(prefix + relative).toString('utf8')
      if (source.includes('<APIPage ')) apiCount++
      const article = convertMdx(source, {
        relative,
        sourceUrl,
        ids,
        files,
        lang,
      })
      if (!article.title || !article.content) {
        throw new Error(`Empty imported page: ${relative}`)
      }
      const file = `articles/${id}.json`
      await fs.mkdir(path.dirname(path.join(output, lang, file)), {
        recursive: true,
      })
      await fs.writeFile(
        path.join(output, lang, file),
        `${JSON.stringify(
          { content: article.content, notes: article.notes },
          null,
          2
        )}\n`
      )
      let groupId = id.split('/')[0]
      if (id === 'index') groupId = 'guide'
      if (id.startsWith('api/ai-model/') || id.startsWith('api/management/')) {
        groupId = id.split('/').slice(0, 3).join('/')
      } else if (id.startsWith('guide/feature-guide/')) {
        groupId = id.split('/').slice(0, 3).join('/')
      }
      const top = rootMeta.pages.includes(id.split('/')[0])
        ? id.split('/')[0]
        : 'guide'
      const groupMeta = metas.get(groupId)
      let title = groupMeta?.title || metas.get(top)?.title || groupId
      if (groupId !== top && groupMeta?.title) {
        title = `${metas.get(top)?.title || top} / ${title}`
      }
      if (!groups.has(groupId)) {
        groups.set(groupId, { id: groupId, title, pages: [] })
      }
      groups.get(groupId).pages.push({
        id,
        title: article.title,
        description: article.description,
        file,
        sourceUrl,
      })
      for (const note of article.notes) report.notes.push({ lang, id, note })
    }
    const index = {
      revision: REVISION,
      repository: REPOSITORY,
      license: 'CC0-1.0',
      defaultId: 'index',
      groups: [...groups.values()],
    }
    await fs.writeFile(
      path.join(output, lang, 'index.json'),
      `${JSON.stringify(index, null, 2)}\n`
    )
    report.locales[lang] = {
      pages: sorted.length,
      groups: groups.size,
      apiPages: apiCount,
    }
  }
  await fs.writeFile(
    path.join(output, 'snapshot.json'),
    `${JSON.stringify(report, null, 2)}\n`
  )
  return report
}

async function main() {
  const args = process.argv.slice(2)
  const archiveArg = args.indexOf('--archive')
  const outputArg = args.indexOf('--output')
  const output =
    outputArg === -1
      ? path.resolve(
          path.dirname(fileURLToPath(import.meta.url)),
          '../public/docs-upstream'
        )
      : path.resolve(args[outputArg + 1])
  let archive
  if (archiveArg !== -1) archive = await fs.readFile(args[archiveArg + 1])
  else {
    const response = await fetch(
      `https://codeload.github.com/QuantumNous/new-api-docs-v1/tar.gz/${REVISION}`
    )
    if (!response.ok) {
      throw new Error(`Upstream download failed: ${response.status}`)
    }
    archive = Buffer.from(await response.arrayBuffer())
  }
  const report = await generateSnapshot(readTarGzip(archive), output)
  console.log(JSON.stringify(report, null, 2))
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  main().catch((error) => {
    console.error(error.message)
    process.exitCode = 1
  })
}
