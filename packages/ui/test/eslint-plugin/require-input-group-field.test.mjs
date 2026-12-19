import test from 'node:test'
import { RuleTester } from 'eslint'
import * as vueParser from 'vue-eslint-parser'

const requireInputGroupField = (
  await import('../../src/eslint-plugin/rules/require-input-group-field.js')
).default

const vue = new RuleTester({
  languageOptions: { parser: vueParser, ecmaVersion: 2022, sourceType: 'module' }
})

const GROUP = "import InputGroup from '@aziontech/ui/input-group'"

const sfc = (body, imports = GROUP, filename = '/app/src/a.vue') => ({
  code: `<script setup>\n${imports}\n</script>\n<template>${body}</template>`,
  filename
})
const missing = (...args) => ({ ...sfc(...args), errors: [{ messageId: 'noField' }] })

test('require-input-group-field', () => {
  vue.run('require-input-group-field', requireInputGroupField, {
    valid: [
      sfc(
        '<InputGroup><InputGroup.Addon>https://</InputGroup.Addon><InputGroup.Input /></InputGroup>'
      ),
      sfc('<input-group><input-group.Input /></input-group>'),
      sfc(
        '<InputGroup><Select size="small" /><Input /></InputGroup>',
        `${GROUP}\nimport Select from '@aziontech/ui/select'\nimport Input from '@aziontech/ui/input'`
      ),
      sfc(
        '<Group><Body /></Group>',
        "import Group from '@aziontech/ui/input-group-root'\nimport Body from '@aziontech/ui/textarea'"
      ),
      sfc(
        '<InputGroup><InputGroupInput /></InputGroup>',
        "import InputGroup, { InputGroupInput } from '@aziontech/ui/input-group'"
      ),
      sfc(
        '<InputGroup><PasswordInput /></InputGroup>',
        `${GROUP}\nimport PasswordInput from '@aziontech/ui/password-input'`
      ),
      sfc('<InputGroup><input placeholder="domain" /></InputGroup>'),
      sfc('<InputGroup><input type="email" /></InputGroup>'),
      sfc('<InputGroup><input :type="kind" /></InputGroup>'),
      sfc('<InputGroup><textarea /></InputGroup>'),
      sfc('<InputGroup><div contenteditable="true" /></InputGroup>'),
      sfc('<InputGroup><span><input /></span></InputGroup>'),
      sfc('<InputGroup><component :is="field" /></InputGroup>'),
      sfc('<InputGroup><slot /></InputGroup>'),
      sfc(
        '<InputGroup><DomainField /></InputGroup>',
        `${GROUP}\nimport DomainField from './domain-field.vue'`
      ),
      sfc('<InputGroup><GlobalField /></InputGroup>'),
      sfc('<InputGroup><span>no import</span></InputGroup>', ''),
      sfc(
        '<InputGroup><Input /></InputGroup>',
        "import InputGroup from '../input-group/input-group.vue'\nimport Input from '../input/input.vue'",
        '/repo/packages/ui/src/components/input/combobox/combobox.vue'
      ),
      sfc(
        '<Command><InputGroup><Command.Input /></InputGroup></Command>',
        `${GROUP}\nimport Command from '@aziontech/ui/command'`
      ),
      sfc(
        '<InputGroup><CommandInput /></InputGroup>',
        `${GROUP}\nimport { CommandInput } from '@aziontech/ui/command'`
      ),
      sfc(
        '<InputGroup><PropertyFilter /></InputGroup>',
        `${GROUP}\nimport PropertyFilter from '@aziontech/ui/property-filter'`
      ),
      sfc('<InputGroup><input type="date" /></InputGroup>'),
      sfc('<InputGroup><input type /></InputGroup>'),
      sfc('<InputGroup><div role="textbox" /></InputGroup>'),
      sfc(
        '<Button variant="outline" size="small" label="View code" />',
        "import Button from '@aziontech/ui/button'"
      )
    ],
    invalid: [
      missing(
        '<InputGroup size="small"><Select size="small" aria-label="Package manager" /><InputGroup.Addon>npm i @aziontech/ui</InputGroup.Addon><CopyButton variant="ghost" value="npm i @aziontech/ui" /></InputGroup>',
        `${GROUP}\nimport Select from '@aziontech/ui/select'\nimport CopyButton from '@aziontech/ui/copy-button'`
      ),
      missing('<InputGroup><InputGroup.Addon>https://</InputGroup.Addon></InputGroup>'),
      missing('<input-group><input-group.Addon>$</input-group.Addon></input-group>'),
      missing(
        '<Group><Group.Addon>$</Group.Addon></Group>',
        "import Group from '@aziontech/ui/input-group'"
      ),
      missing(
        '<InputGroup><input type="checkbox" /><button type="button">Go</button></InputGroup>'
      ),
      missing('<InputGroup><div contenteditable="false">x</div></InputGroup>'),
      missing(
        '<InputGroup><input type="hidden" /><button role="combobox">npm</button></InputGroup>'
      ),
      missing(
        '<InputGroup><DatePicker /><MultiSelect /></InputGroup>',
        `${GROUP}\nimport DatePicker from '@aziontech/ui/date-picker'\nimport MultiSelect from '@aziontech/ui/multi-select'`
      ),
      missing(
        '<InputGroup><InputGroupAddon>$</InputGroupAddon></InputGroup>',
        "import InputGroup, { InputGroupAddon } from '@aziontech/ui/input-group'"
      ),
      missing(
        '<InputGroup><Button label="Go" /></InputGroup>',
        "import InputGroup from '@aziontech/ui/input-group-root'\nimport Button from '@aziontech/ui/button'"
      ),
      missing(
        '<InputGroup><Select /></InputGroup>',
        "import InputGroup from '../input-group/index.ts'\nimport Select from '../select/select.vue'",
        '/repo/packages/ui/src/components/input/combobox/combobox.vue'
      )
    ]
  })
})
