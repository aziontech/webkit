import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import { inlineLlmsPages } from '../plugins/llms-pages.ts'

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')

test('the site serves block and component pages with their code inlined, the package names the files', () => {
  const pages = inlineLlmsPages()
  assert.match(pages['blocks/view/view-table.md'] ?? '', /^## Code \(`Default`\)\n\n```vue\n/m)
  assert.match(pages['components/table.md'] ?? '', /^### Default\n\n```vue\n/m)
  const shipped = read('../../../packages/ui/llms/blocks/view/view-table.md')
  assert.doesNotMatch(shipped, /^## Code \(/m)
  assert.match(shipped, /^- `blocks\/view\/view-table\/view-table\.vue` \(`Default`\)$/m)
  const plugin = read('../plugins/docs-plugin.ts')
  assert.match(plugin, /writeFileSync\(join\(out, 'llms', file\), text\)/)
  assert.match(plugin, /inlineLlmsPages\(\)\[url\.slice\('\/llms\/'\.length\)\]/)
})
