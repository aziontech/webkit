import test from 'node:test'
import { RuleTester } from 'eslint'
import * as vueParser from 'vue-eslint-parser'

const rule = (await import('../../src/eslint-plugin/rules/require-stable-slot-forwarding.js'))
  .default

const vue = new RuleTester({
  languageOptions: { parser: vueParser, ecmaVersion: 2022, sourceType: 'module' }
})

const sfc = (body, filename = 'list.vue') => ({ code: `<template>${body}</template>`, filename })
const bad = (body, filename) => ({ ...sfc(body, filename), errors: [{ messageId: 'unstable' }] })

test('require-stable-slot-forwarding', () => {
  vue.run('require-stable-slot-forwarding', rule, {
    valid: [
      sfc(
        '<Row v-for="r in rows" :key="r.id"><template #actions><slot name="actions" :row="r" /></template></Row>'
      ),
      sfc(
        '<Row v-for="r in rows" :key="r.id" :actionable="Boolean($slots.actions)"><template #actions><slot name="actions" /></template></Row>'
      ),
      sfc('<Card><template v-if="$slots.footer" #footer><slot name="footer" /></template></Card>'),
      sfc(
        '<Row v-for="r in rows" :key="r.id"><template v-if="r.icon" #leading><i :class="r.icon" /></template></Row>'
      ),
      sfc(
        '<Quote v-for="q in quotes" :key="q.id"><template v-if="q.mark" #mark>{{ q.mark }}</template><template v-if="slots.actions" #actions><slot name="actions" /></template></Quote>'
      ),
      sfc(
        '<ul><li v-for="r in rows" :key="r.id"><slot v-if="$slots.item" name="item" :row="r" /></li></ul>'
      )
    ],
    invalid: [
      bad(
        '<Row v-for="r in rows" :key="r.id"><template v-if="$slots.actions" #actions><slot name="actions" /></template></Row>'
      ),
      bad(
        `<div v-for="g in groups" :key="g.id"><Row><template v-if="$slots['tag']" #tag><slot name="tag" /></template></Row></div>`
      ),
      bad(
        `<Item v-for="s in steps" :key="s.id"><template v-if="slots['step-empty'] || s.skipped" #empty><slot name="step-empty" /></template></Item>`
      ),
      bad(
        '<div><TreeNode :item="child"><template v-if="$slots.item" #item="scope"><slot name="item" v-bind="scope" /></template></TreeNode></div>',
        'tree-node.vue'
      )
    ]
  })
})
