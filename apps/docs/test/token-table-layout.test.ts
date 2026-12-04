import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const source = (file: string) =>
  readFileSync(resolve(HERE, '../src/components/tokens', file), 'utf8')

test('token tables and palette strips skip layout while off screen, with a sized placeholder', () => {
  for (const file of ['token-table.vue', 'palette-strips.vue']) {
    const markup = source(file)
    assert.match(markup, /\[content-visibility:auto\]/, `${file} lays out every row on load`)
    assert.match(
      markup,
      /\[contain-intrinsic-block-size:auto_/,
      `${file} has no placeholder height`
    )
  }
})

test('the Color page ships its token rows and palette strips as sized placeholders, rendered near the viewport', () => {
  const view = readFileSync(resolve(HERE, '../src/components/tokens-view.vue'), 'utf8')
  const color = /<template v-if="kind === 'color'">([\s\S]*?)<\/template>/.exec(view)?.[1] ?? ''
  assert.match(
    color,
    /<TokenTable[^>]*\blazy\b/,
    'the semantic tables render every row on the server'
  )
  const table = source('token-table.vue')
  assert.match(
    table,
    /<DeferredRender\s+:eager="!lazy"/,
    'a lazy token table still renders its rows'
  )
  assert.match(table, /var\(--token-table-row-count\)\*8\.5rem/, 'the placeholder has no height')
  assert.match(source('palette-strips.vue'), /<DeferredRender class="h-24">/)
  const deferred = readFileSync(resolve(HERE, '../src/components/deferred-render.vue'), 'utf8')
  assert.match(deferred, /const shown = ref\(props\.eager\)/, 'the server renders the content')
  assert.match(deferred, /scheduleMount\(/, 'every table renders in the same task')
  assert.match(deferred, /new IntersectionObserver\(/)
})
