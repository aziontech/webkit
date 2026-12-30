import '../../reflow.css'

import { cleanup, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'

import EditRuleBuilder from '../../../../blocks/edit/edit-rule-builder/edit-rule-builder.vue'
import { FIREWALL_RULE_SOURCES } from '../../../../blocks/edit/edit-rule-builder/lib/firewall-rules-copy'
import {
  sampleFirewallRule,
  sampleFirewallSources,
  sampleRule,
  sampleRuleSources
} from '../../../../blocks/edit/edit-rule-builder/sample'

afterEach(async () => {
  cleanup()
  document.documentElement.dir = ''
  await page.viewport(1280, 900)
})

const RULES = {
  application: { rule: sampleRule, sources: sampleRuleSources },
  firewall: {
    rule: sampleFirewallRule,
    phases: [],
    sources: { ...FIREWALL_RULE_SOURCES, ...sampleFirewallSources }
  }
}

const box = (element: Element) => element.getBoundingClientRect()

const opened = async (subject: keyof typeof RULES, width: number, dir: string) => {
  await page.viewport(width, 900)
  document.documentElement.dir = dir
  render(EditRuleBuilder, { props: { ...RULES[subject], open: true } })
  const panel = await waitFor(() => {
    const found = document.querySelector<HTMLElement>('[role="dialog"]')
    expect(found).not.toBeNull()
    return found!
  })
  await waitFor(() => expect(box(panel).right).toBeLessThanOrEqual(width))
  await Promise.all(panel.getAnimations().map((animation) => animation.finished))
  return panel
}

describe('edit-rule-builder layout', () => {
  it.each([
    ['application', 1280, 'ltr'],
    ['application', 390, 'ltr'],
    ['firewall', 1280, 'ltr'],
    ['firewall', 390, 'rtl']
  ] as const)(
    'draws the condition groups of an %s rule with the edges and the inset of the behaviors at %i px in %s',
    async (subject, width, dir) => {
      const panel = await opened(subject, width, dir)
      const list = panel.querySelector('[aria-label="Behaviors"] [data-row]')!
      const behaviors = list.closest('[data-slot="card"]')!
      const inset = (frame: Element, cell: Element) => [
        box(cell).left - box(frame).left,
        box(frame).right - box(cell).right
      ]
      const [start, end] = inset(
        behaviors,
        behaviors.querySelector('[data-testid="attribute-editor__cell-frame"]')!
      )
      const groups = panel.querySelectorAll('[data-testid="attribute-editor__group"]')
      expect(groups).toHaveLength(RULES[subject].rule.criteria.length)
      for (const group of groups) {
        const frame = group.lastElementChild!
        expect(box(frame).left).toBeCloseTo(box(behaviors).left, 0)
        expect(box(frame).right).toBeCloseTo(box(behaviors).right, 0)
        const [left, right] = inset(
          frame,
          frame.querySelector('[data-testid="attribute-editor__cell-frame"]')!
        )
        expect(left).toBeCloseTo(start!, 0)
        expect(right).toBeCloseTo(end!, 0)
      }
    }
  )

  it.each([1280, 390])('keeps whole behavior names inside the drawer at %i px', async (width) => {
    const panel = await opened('application', width, 'ltr')
    const rows = [...panel.querySelectorAll<HTMLElement>('[aria-label="Behaviors"] [data-row]')]
    expect(rows).toHaveLength(2)
    for (const row of rows) {
      expect(box(row).right).toBeLessThanOrEqual(width)
      const type = row.querySelector<HTMLElement>('button[role="combobox"]')!
      const cut = [type, ...type.querySelectorAll('*')].filter(
        (el) => getComputedStyle(el).textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth
      )
      expect(cut).toEqual([])
    }
  })
})
