import { readFileSync } from 'node:fs'

import noLiteralBlockCopy from './no-literal-block-copy.js'

const BASELINE = JSON.parse(
  readFileSync(new URL('../block-copy-baseline.json', import.meta.url), 'utf-8')
)

export const BLOCK_COPY_IGNORES = [
  '**/variants/**',
  '**/sample.ts',
  '**/sample-*.ts',
  '**/*-copy.ts',
  '**/*.test.ts'
]

export const blockCopyConfig = (root) => ({
  files: [`${root}/**/*.{ts,vue}`],
  ignores: [...BLOCK_COPY_IGNORES, ...BASELINE.map((id) => `${root}/${id}/**`)],
  plugins: { blocks: { rules: { 'no-literal-copy': noLiteralBlockCopy } } },
  rules: { 'blocks/no-literal-copy': 'error' }
})
