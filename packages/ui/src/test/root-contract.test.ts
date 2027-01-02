import { render, waitFor } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import type { Component, ComponentInternalInstance, VNode } from 'vue'
import { defineComponent, getCurrentInstance, h } from 'vue'

const EXAMPLES = import.meta.glob<{ default: Component }>([
  '../../examples/*/default.vue',
  '!../../examples/assets-*/**',
  '!../../examples/toast/**'
])

const SPLIT = new Set([
  'checkbox',
  'combobox',
  'confirm-dialog',
  'input',
  'markdown-editor',
  'number-input',
  'otp-input',
  'password-input',
  'shortcuts-dialog',
  'slider'
])

const ID_FROM_ANCHOR = new Set(['doc-changelog-entry', 'doc-heading'])

const pascal = (name: string): string =>
  name.replace(/(?:^|-)([a-z0-9])/g, (_match, letter: string) => letter.toUpperCase())

const nameOf = (instance: ComponentInternalInstance): string | undefined =>
  (instance.type as { name?: string }).name

function findInstance(vnode: VNode, name: string): ComponentInternalInstance | null {
  if (vnode.component) {
    if (nameOf(vnode.component) === name) return vnode.component
    return findInstance(vnode.component.subTree, name)
  }
  if (vnode.suspense?.activeBranch) return findInstance(vnode.suspense.activeBranch, name)
  for (const child of Array.isArray(vnode.children) ? vnode.children : []) {
    const found = child && typeof child === 'object' && 'type' in child && findInstance(child, name)
    if (found) return found
  }
  return null
}

const mountRoot = (component: Component): ComponentInternalInstance => {
  let root: ComponentInternalInstance | null = null
  render(
    defineComponent(() => {
      root = getCurrentInstance()
      return () => h(component)
    })
  )
  return root!
}

type Provided = ComponentInternalInstance & { provides: object }

const beside = (source: ComponentInternalInstance, attrs: Record<string, unknown>) =>
  defineComponent(() => {
    const own = getCurrentInstance() as Provided
    own.provides = Object.create((source.parent as Provided).provides) as object
    const { id: _id, class: _class, ...props } = source.vnode.props ?? {}
    return () => h(source.type as Component, { ...props, ...attrs }, source.vnode.children as never)
  })

describe('every component root takes the attributes of the page', () => {
  it.each(Object.entries(EXAMPLES).map(([path, load]) => [path.split('/').at(-2)!, load] as const))(
    '%s',
    async (name, load) => {
      const root = mountRoot((await load()).default)
      const source = await waitFor(() => {
        const found = findInstance(root.subTree, pascal(name))
        expect(found, `the default example renders ${pascal(name)}`).toBeTruthy()
        return found!
      })
      render(
        beside(source, {
          id: 'contract-id',
          class: 'contract-class',
          'data-testid': 'contract-test-id',
          'data-contract': 'kept',
          ...(name.endsWith('-dialog') ? { open: true } : {})
        })
      )
      const [tested, classed, attributed, identified] = await waitFor(() => {
        const found = [
          '[data-testid="contract-test-id"]',
          '.contract-class',
          '[data-contract="kept"]',
          '#contract-id'
        ].map((selector) => document.querySelector(selector))
        expect(found[0], 'data-testid reaches the component').toBeTruthy()
        return found
      })
      expect(classed, 'class reaches the component').toBeTruthy()
      expect(attributed, 'data attributes reach the component').toBeTruthy()
      if (!ID_FROM_ANCHOR.has(name)) expect(identified, 'id reaches the component').toBeTruthy()
      const together = classed === tested && attributed === tested
      expect(together, 'class, data attributes and data-testid sit on one element').toBe(
        !SPLIT.has(name)
      )
    }
  )
})
