import { stripVTControlCharacters } from 'node:util'

export const ENGINE_CRASH_SIGNATURES = [
  'Browser connection was closed while running tests',
  'Stalled: no test started or finished'
]

export function engineCrash(output) {
  const text = stripVTControlCharacters(output)
  const signature = ENGINE_CRASH_SIGNATURES.find((line) => text.includes(line))
  if (!signature) return null
  if (/^\s*FAIL\s/m.test(text) || /^\s*Tests\s.*\d+ failed/m.test(text)) return null
  return signature
}
