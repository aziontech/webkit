import { readFileSync } from 'node:fs'

import noLiteralBlockCopy from './no-literal-block-copy.js'

const readJson = (name) => JSON.parse(readFileSync(new URL(`../${name}`, import.meta.url), 'utf-8'))

const BASELINE = readJson('block-copy-baseline.json')

const CONTENT = Object.keys(readJson('block-copy-content.json'))

export const BLOCK_COPY_IGNORES = [
  '**/variants/**',
  '**/sample.ts',
  '**/sample-*.ts',
  '**/*-copy.ts',
  '**/*.test.ts'
]

export const blockCopyConfig = (root) => ({
  files: [`${root}/**/*.{ts,vue}`],
  ignores: [
    ...BLOCK_COPY_IGNORES,
    ...CONTENT.map((path) => `${root}/${path}`),
    ...BASELINE.map((id) => `${root}/${id}/**`)
  ],
  plugins: { blocks: { rules: { 'no-literal-copy': noLiteralBlockCopy } } },
  rules: { 'blocks/no-literal-copy': 'error' }
})
