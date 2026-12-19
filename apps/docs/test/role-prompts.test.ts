import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { buildPrompt, contributePrompt } from '../src/lib/role-prompts.ts'

const repo = fileURLToPath(new URL('../../../', import.meta.url))
const read = (path: string) => readFileSync(`${repo}${path}`, 'utf8')

test('the home hero has no prompt button, and each role card copies its own prompt', () => {
  const page = read('apps/docs/src/pages/home-page.vue')
  const template = page.slice(page.indexOf('<template>'))
  const hero = template.slice(template.indexOf('<DocHero'), template.indexOf('</DocHero>'))
  assert.doesNotMatch(hero, /CopyPromptButton/)
  assert.doesNotMatch(hero, /#note/)
  assert.match(page, /import \{ buildPrompt, contributePrompt \} from '\.\.\/lib\/role-prompts'/)
  const role = template.slice(
    template.indexOf('aria-labelledby="start-by-role"'),
    template.indexOf('v-for="(section, position) in sections"')
  )
  assert.match(role, /<CopyPromptButton[^>]*:value="path\.prompt"/s)
  assert.match(page, /prompt: buildPrompt,\s*promptLabel: t\.copyBuildPrompt/)
  assert.match(page, /prompt: contributePrompt,\s*promptLabel: t\.copyContributePrompt/)
})

test('the For AI page copies the contributor prompt in its Contribute section', () => {
  const page = read('apps/docs/src/pages/ai-page.vue')
  assert.match(page, /<CopyPromptButton\s+:value="contributePrompt"/)
  assert.match(read('packages/ui/docs/AI.md'), /^## Contribute$/m)
})

test('the role prompts on GitHub match the docs site word for word', () => {
  const shows: Record<string, string[]> = {
    'README.md': [buildPrompt, contributePrompt],
    'CONTRIBUTING.md': [contributePrompt],
    'packages/ui/README.md': [buildPrompt],
    'packages/ui/docs/AI.md': [buildPrompt]
  }
  for (const [file, prompts] of Object.entries(shows)) {
    const text = read(file)
    for (const prompt of prompts)
      assert.ok(
        text.includes(prompt),
        `${file} shows ${prompt === buildPrompt ? 'buildPrompt' : 'contributePrompt'} word for word`
      )
  }
})

test('the docs catalog drops the old prompt and names each prompt button', () => {
  const i18n = read('apps/docs/src/lib/i18n.ts')
  assert.doesNotMatch(i18n, /\bagentPrompt:/)
  assert.doesNotMatch(i18n, /\bhomeNote:/)
  for (const key of ['copyBuildPrompt', 'copyContributePrompt'])
    assert.match(i18n, new RegExp(`\\b${key}: '[^']+'`), key)
})
