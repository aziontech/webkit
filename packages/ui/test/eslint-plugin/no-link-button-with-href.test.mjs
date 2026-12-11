import test from 'node:test'
import { RuleTester } from 'eslint'
import * as vueParser from 'vue-eslint-parser'

const rule = (await import('../../src/eslint-plugin/rules/no-link-button-with-href.js')).default

const vue = new RuleTester({
  languageOptions: { parser: vueParser, ecmaVersion: 2022, sourceType: 'module' }
})

const sfc = (body) => ({ code: `<template>${body}</template>`, filename: 'a.vue' })
const bad = (body) => ({ ...sfc(body), errors: [{ messageId: 'withHref' }] })

test('no-link-button-with-href', () => {
  vue.run('no-link-button-with-href', rule, {
    valid: [
      sfc('<Link href="/docs" label="Docs" />'),
      sfc('<Button variant="link" label="Resend" @click="resend" />'),
      sfc('<Button variant="outline" label="Docs" href="/docs" />'),
      sfc('<Button label="Docs" :href="docsHref" />')
    ],
    invalid: [
      bad('<Button variant="link" label="Docs" href="/docs" />'),
      bad('<Button variant="link" label="Docs" :href="docsHref" />'),
      bad('<button variant="link" label="Docs" v-bind:href="docsHref" />')
    ]
  })
})
