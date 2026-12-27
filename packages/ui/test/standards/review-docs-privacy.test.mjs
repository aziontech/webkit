import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const PKG = resolve(fileURLToPath(new URL('../..', import.meta.url)))
const REVIEWS = join(PKG, 'docs/reviews')
const ROLE_MAILBOXES = new Set(['dpo', 'privacy', 'support', 'security', 'sales'])
const DOCUMENTATION_IP = /^(?:127\.|0\.0\.0\.0$|192\.0\.2\.|198\.51\.100\.|203\.0\.113\.)/
const HOST_IP =
  /(?:\/\/|@)((?:\d{1,3}\.){3}\d{1,3})\b|(?<![\w.-])((?:\d{1,3}\.){3}\d{1,3}):\d{2,5}\b/g
const TEXT = /\.(md|json|txt|mjs|ts|vue|html|csv|tsv|yml)$/

const files = readdirSync(REVIEWS, { recursive: true })
  .map((file) => join(REVIEWS, String(file)))
  .filter((file) => TEXT.test(file) && statSync(file).isFile())

test('the review docs hold no personal company address, no server address and no build-host path', () => {
  const found = []
  for (const file of files) {
    const text = readFileSync(file, 'utf8')
    for (const [, local] of text.matchAll(/\b([\w.%+-]+)@azion\.com\b/g))
      if (!ROLE_MAILBOXES.has(local)) found.push(`${relative(PKG, file)}: ${local}@azion.com`)
    for (const [path] of text.matchAll(
      /(?<![\w.:])\/(?:data\/claude|tmp\/claude[\w-]*|root|home\/[a-z][\w-]*)\/[^\s'"`)]*/g
    ))
      found.push(`${relative(PKG, file)}: ${path}`)
    for (const [, url, port] of text.matchAll(HOST_IP))
      if (!DOCUMENTATION_IP.test(url ?? port)) found.push(`${relative(PKG, file)}: ${url ?? port}`)
  }
  assert.deepEqual(found, [])
})
