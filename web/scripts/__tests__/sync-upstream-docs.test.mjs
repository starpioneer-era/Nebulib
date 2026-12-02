import assert from 'node:assert/strict'
import test from 'node:test'

import { convertMdx, frontMatter, renderApi } from '../sync-upstream-docs.mjs'

function context() {
  return {
    relative: 'index.mdx',
    sourceUrl: 'https://docs.newapi.pro/zh/docs',
    lang: 'zh',
    ids: new Set(['index', 'guide/token']),
    files: new Map(),
  }
}

test('imports BOM frontmatter and converts cards to working local links', () => {
  const source =
    '\uFEFF---\ntitle: 快速开始\ndescription: 接入指南\n---\n\nimport { Card } from "fumadocs-ui/components/card";\n\n<Cards>\n<Card icon={<Key />} title="创建密钥" href="/zh/docs/guide/token#创建" description="按步骤接入" />\n</Cards>'
  const article = convertMdx(source, context())
  assert.equal(article.title, '快速开始')
  assert.equal(article.description, '接入指南')
  assert.match(
    article.content,
    /\[创建密钥\]\(\/docs\?doc=guide%2Ftoken#%E5%88%9B%E5%BB%BA\)/
  )
  assert.doesNotMatch(
    article.content,
    /<Card|import |docs.newapi.pro\/docs\?doc/
  )
})

test('keeps fenced examples byte-for-byte while rewriting prose links and images', () => {
  const code =
    '```json\n{"sample":"<Card title=\\"Example\\" />", "link":"[x](/zh/docs/guide/token)"}\n\n\n```'
  const article = convertMdx(
    `---\ntitle: Test\n---\n\n${
      code
    }\n\n<a href="/zh/docs/guide/token">密钥</a>\n\n![guide](/assets/guide/example.png)`,
    context()
  )
  assert.ok(article.content.includes(code))
  assert.ok(article.content.includes('[密钥](/docs?doc=guide%2Ftoken)'))
  assert.ok(
    article.content.includes(
      '![guide](https://docs.newapi.pro/assets/guide/example.png)'
    )
  )
})

test('retains request and response schemas and complete API definition without executing MDX', () => {
  const spec = {
    openapi: '3.0.0',
    paths: {
      '/v1/test': {
        post: {
          parameters: [
            { name: 'test', in: 'query', schema: { type: 'string' } },
          ],
          requestBody: {
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Payload' },
              },
            },
          },
          responses: {
            200: {
              description: 'OK [link](/zh/docs/guide/token)',
              content: { 'application/json': { schema: { type: 'object' } } },
            },
          },
        },
      },
    },
    components: {
      schemas: {
        Payload: {
          type: 'object',
          properties: { prompt: { type: 'string', description: 'User input' } },
        },
      },
    },
  }
  const ctx = context()
  ctx.files.set('openapi/test.json', Buffer.from(JSON.stringify(spec)))
  const article = convertMdx(
    '---\ntitle: API\n---\n<APIPage document={"openapi/test.json"} operations={[{"path":"/v1/test","method":"post"}]} />',
    ctx
  )
  assert.match(article.content, /## POST \/v1\/test/)
  assert.match(article.content, /### 请求体/)
  assert.match(article.content, /### 响应/)
  assert.ok(
    article.content.includes('<details>\n<summary>完整 OpenAPI 定义</summary>')
  )
  const fullDefinition = article.content
    .split('<summary>完整 OpenAPI 定义</summary>')[1]
    .match(/```json\n([\s\S]*?)\n```/)[1]
  assert.deepEqual(JSON.parse(fullDefinition), spec)
  assert.throws(
    () => renderApi(spec, [{ path: '/missing', method: 'get' }], 'en'),
    /Missing OpenAPI operation/
  )
})

test('unknown executable MDX fails import, and community interaction remains explicitly external', () => {
  assert.throws(
    () =>
      convertMdx('---\ntitle: Test\n---\n<Unsafe thing={run()} />', context()),
    /Unknown MDX component/
  )
  const article = convertMdx(
    '---\ntitle: Community\n---\n<CommunityQuiz locale="zh" />',
    context()
  )
  assert.equal(article.notes.length, 1)
  assert.match(article.content, /社区问卷需要在原版文档站点完成/)
  assert.ok(article.content.includes('https://docs.newapi.pro/zh/docs'))
  assert.doesNotMatch(article.content, /<CommunityQuiz/)
})

test('frontmatter reads folded descriptions without consuming document paragraphs', () => {
  assert.deepEqual(
    frontMatter(
      '---\ntitle: "Example"\ndescription: >\n  First line\n  second line\n---\nBody'
    ),
    { title: 'Example', description: 'First line second line', body: 'Body' }
  )
})

test('preserves inline placeholders instead of treating them as MDX elements', () => {
  const article = convertMdx(
    '---\ntitle: API\n---\nUse `<ServerAddress>` and `<NEW_API_KEY>` in your request.',
    context()
  )
  assert.ok(article.content.includes('`<ServerAddress>`'))
  assert.ok(article.content.includes('`<NEW_API_KEY>`'))
})

test('shows common API body fields in a table and folds raw definitions', () => {
  const schema = {
    type: 'object',
    required: ['model', 'messages'],
    properties: {
      model: { type: 'string', description: 'Model ID' },
      messages: {
        type: 'array',
        items: { type: 'object', properties: { role: { type: 'string' } } },
      },
      stream: { type: 'boolean', description: 'Enable streaming' },
    },
  }
  const responseSchema = {
    type: 'object',
    properties: { id: { type: 'string' } },
  }
  const operation = {
    description: 'Chat completion description',
    requestBody: { content: { 'application/json': { schema } } },
    responses: {
      200: {
        description: 'OK',
        content: { 'application/json': { schema: responseSchema } },
      },
    },
  }
  const spec = { paths: { '/v1/chat/completions': { post: operation } } }
  const content = renderApi(
    spec,
    [{ path: '/v1/chat/completions', method: 'post' }],
    'en',
    'Chat completion description'
  )
  assert.ok(content.includes('| `model` | string | Yes | Model ID |'))
  assert.ok(content.includes('| `messages` | array | Yes |'))
  assert.ok(content.includes('| `stream` | boolean | No | Enable streaming |'))
  assert.ok(content.includes('| `messages[].role` | string |'))
  assert.ok(
    content.includes('<summary>View complete request body definition</summary>')
  )
  assert.ok(
    content.includes('<summary>View complete 200 response definition</summary>')
  )
  assert.doesNotMatch(content, /Chat completion description\n/)
})

test('preserves inline video as an original demonstration link', () => {
  const article = convertMdx(
    '---\ntitle: Channel\n---\n<video src="/assets/guide/demo.mp4" autoPlay />',
    context()
  )
  assert.ok(
    article.content.includes(
      '[观看原版演示视频](https://docs.newapi.pro/assets/guide/demo.mp4)'
    )
  )
  assert.doesNotMatch(article.content, /<video/)
})

test('removes pathological prose padding while retaining hard breaks and code whitespace', () => {
  const padding = ' '.repeat(2048)
  const source = [
    '---',
    'title: Padding example',
    '---',
    `Prose with a hard break${padding}`,
    'Next line.',
    '```text',
    `fenced example${padding}`,
    '```',
    '',
    `    indented example${padding}`,
    '',
    `<pre>preformatted example${padding}`,
    '</pre>',
    '',
    `Ordinary padding${' '.repeat(8)}`,
    'Last paragraph.',
  ].join('\n')
  const article = convertMdx(source, context())
  assert.ok(article.content.includes('Prose with a hard break  \nNext line.'))
  assert.ok(article.content.includes(`fenced example${padding}\n`))
  assert.ok(article.content.includes(`    indented example${padding}\n`))
  assert.ok(
    article.content.includes(`<pre>preformatted example${padding}\n</pre>`)
  )
  assert.ok(article.content.includes(`Ordinary padding${' '.repeat(8)}\n`))
})
