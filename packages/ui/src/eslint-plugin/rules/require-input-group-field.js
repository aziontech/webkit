import { dirname, resolve } from 'node:path'

import { templateBodyVisitorFactory } from '../lib/rule-utils.js'

const AZION_UI_PREFIX = '@aziontech/ui/'
const COMPONENTS_DIR = '/packages/ui/src/components/'

const INPUT_GROUP = new Set(['input-group', 'input-group-root'])

const TEXT_ENTRY = new Set([
  'input',
  'input-group-input',
  'textarea',
  'number-input',
  'password-input',
  'phone-input',
  'otp-input',
  'combobox',
  'tag-editor',
  'markdown-editor',
  'code-editor',
  'table-search',
  'command-input',
  'prompt-input',
  'prompt-input-root',
  'property-filter'
])

const NON_TEXT_INPUT_TYPES = new Set([
  'button',
  'checkbox',
  'color',
  'file',
  'hidden',
  'image',
  'radio',
  'range',
  'reset',
  'submit'
])

const TEXT_ROLES = new Set(['textbox', 'searchbox'])

const pascal = (name) =>
  String(name || '')
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('')

const kebab = (name) =>
  String(name || '')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase()

function kitName(source, filename) {
  if (source.startsWith(AZION_UI_PREFIX)) return source.slice(AZION_UI_PREFIX.length)
  if (!source.startsWith('.') || !filename) return null
  const absolute = resolve(dirname(filename), source).split('\\').join('/')
  if (!absolute.includes(COMPONENTS_DIR)) return null
  const segments = absolute.split('/')
  const last = segments.at(-1).replace(/\.(vue|ts|js)$/, '')
  return last === 'index' ? segments.at(-2) : last
}

function attribute(node, name) {
  return (node.startTag?.attributes ?? []).find((attr) =>
    attr.directive
      ? attr.key.name?.name === 'bind' && attr.key.argument?.name === name
      : attr.key.name === name
  )
}

function isEditable(node) {
  const editable = attribute(node, 'contenteditable')
  return Boolean(editable && (editable.directive || editable.value?.value !== 'false'))
}

function hasTextRole(node) {
  const role = attribute(node, 'role')
  return Boolean(role && !role.directive && TEXT_ROLES.has(String(role.value?.value ?? '').trim()))
}

function inputKind(node) {
  const type = attribute(node, 'type')
  if (!type || type.directive) return 'text'
  const value = String(type.value?.value ?? '')
    .trim()
    .toLowerCase()
  return NON_TEXT_INPUT_TYPES.has(value) ? 'other' : 'text'
}

function nativeKind(node) {
  const name = node.rawName.toLowerCase()
  if (name === 'textarea') return 'text'
  if (name === 'slot' || (name === 'component' && attribute(node, 'is'))) return 'unknown'
  if (isEditable(node) || hasTextRole(node)) return 'text'
  return name === 'input' ? inputKind(node) : 'other'
}

const isNativeTag = (rawName) => /^[a-z][a-z0-9]*$/.test(rawName) || rawName === 'component'

function bindingName(specifier, name) {
  if (specifier.type === 'ImportDefaultSpecifier') return name
  if (specifier.type !== 'ImportSpecifier') return null
  const imported = specifier.imported?.name ?? specifier.imported?.value
  return imported === 'default' ? name : kebab(imported)
}

function recordImport(bindings, node, filename) {
  const source = node.source?.value
  if (typeof source !== 'string') return
  const name = kitName(source, filename)
  for (const specifier of node.specifiers)
    bindings.set(specifier.local.name, name ? bindingName(specifier, name) : null)
}

function classifier(bindings) {
  const componentOf = (rawName) => {
    const [base, member] = rawName.split('.')
    const binding = bindings.has(base) ? base : pascal(base)
    const name = bindings.get(binding)
    if (!name) return { known: false }
    return { known: true, name: member ? `${name}-${kebab(member)}` : name }
  }

  const kindOf = (node) => {
    if (isNativeTag(node.rawName)) return nativeKind(node)
    const component = componentOf(node.rawName)
    if (!component.known) return 'unknown'
    return TEXT_ENTRY.has(component.name) ? 'text' : 'other'
  }

  const scan = (node) => {
    let unknown = false
    for (const child of node.children ?? []) {
      if (child.type !== 'VElement') continue
      const kind = kindOf(child)
      const inner = kind === 'text' ? 'text' : scan(child)
      if (inner === 'text') return 'text'
      if (kind === 'unknown' || inner === 'unknown') unknown = true
    }
    return unknown ? 'unknown' : 'none'
  }

  const isInputGroup = (node) => {
    if (node.rawName.includes('.')) return false
    const component = componentOf(node.rawName)
    return component.known && INPUT_GROUP.has(component.name)
  }

  return { isInputGroup, scan }
}

export default {
  meta: {
    type: 'problem',
    docs: {
      description:
        'An InputGroup frames a text field: it draws the field outline (--border-input) around ' +
        'a control a person types into. A group with no text field (a picker, a read-only value, ' +
        'a copy button) is a button-like control and takes the toolbar outline (--border-default) ' +
        'of the outline buttons beside it, so its outline would not match theirs.'
    },
    schema: [],
    messages: {
      noField:
        'InputGroup holds no text field. InputGroup frames a text field and draws the field ' +
        'outline (--border-input); a row of a picker, a value and a button is a button-like ' +
        'control and takes the toolbar outline (--border-default) of the outline Button beside ' +
        'it, so the two outlines differ in dark. Add the field the group frames ' +
        '(InputGroup.Input, Input, Textarea), or drop the InputGroup and lay the parts out in a ' +
        'plain row: Select variant="ghost" for the picker and CopyText for a value with its copy ' +
        'button.'
    }
  },
  create(context) {
    const filename = context.filename ?? context.getFilename?.() ?? ''
    const bindings = new Map()
    const scriptVisitor = {
      ImportDeclaration(node) {
        recordImport(bindings, node, filename)
      }
    }
    const { isInputGroup, scan } = classifier(bindings)

    const factory = templateBodyVisitorFactory(context)
    if (!factory) return scriptVisitor

    return factory(
      {
        VElement(node) {
          if (isNativeTag(node.rawName) || !isInputGroup(node)) return
          if (scan(node) === 'none') context.report({ node: node.startTag, messageId: 'noField' })
        }
      },
      scriptVisitor
    )
  }
}
