import { fireEvent, render, waitFor } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import CardError from '../../../blocks/view/view-card/variants/error.vue'
import CardNoMatch from '../../../blocks/view/view-card/variants/no-match.vue'
import EventsExplorerError from '../../../blocks/view/view-events-explorer/variants/error.vue'
import EventsExplorerNoMatch from '../../../blocks/view/view-events-explorer/variants/no-match.vue'
import FileBrowserError from '../../../blocks/view/view-file-browser/variants/error.vue'
import FileBrowserLoading from '../../../blocks/view/view-file-browser/variants/loading.vue'
import FileBrowserNoMatch from '../../../blocks/view/view-file-browser/variants/no-match.vue'
import QueryEditorNoMatch from '../../../blocks/view/view-query-editor/variants/no-match.vue'
import RuleListNoMatch from '../../../blocks/view/view-rule-list/variants/no-match.vue'
import RulesReview from '../../../blocks/view/view-rule-list/variants/review-changes.vue'
import TableError from '../../../blocks/view/view-table/variants/error.vue'
import TableNoMatch from '../../../blocks/view/view-table/variants/no-match.vue'
import TemplateBrowserError from '../../../blocks/view/view-template-browser/variants/error.vue'
import WafAllow from '../../../blocks/view/view-waf-tuning/variants/allow.vue'
import WafTuningNoMatch from '../../../blocks/view/view-waf-tuning/variants/no-match.vue'
import { expectNoA11yViolations } from '../axe'
import { useToastRegion } from '../toast-region'

const labelOf = (button: Element) => {
  const copy = button.cloneNode(true) as Element
  copy.querySelectorAll('[aria-hidden="true"]').forEach((node) => node.remove())
  return copy.textContent?.trim() ?? ''
}

useToastRegion()

const dialog = () => document.querySelector('[role="dialog"]') as HTMLElement | null

const buttonIn = (root: HTMLElement, text: string) =>
  Array.from(root.querySelectorAll('button')).find(
    (button) => labelOf(button) === text
  ) as HTMLButtonElement
describe('open dialogs of the firewall-rules blocks', () => {
  it('view-rule-list review dialog has no axe violations', async () => {
    render(RulesReview)
    await waitFor(() => expect(dialog()).not.toBeNull())
    await expectNoA11yViolations(dialog() as HTMLElement)
  })

  it('view-waf-tuning allow dialog flags the empty reason only after Allow rules, then has no axe violations', async () => {
    render(WafAllow)
    await waitFor(() => expect(dialog()).not.toBeNull())
    const panel = dialog() as HTMLElement
    expect(panel.textContent).toContain('Allow 2 rules')
    expect(panel.textContent).toContain('6 in all')
    expect(panel.textContent).not.toContain('Enter why these requests are legitimate.')
    await fireEvent.click(buttonIn(panel, 'Allow rules'))
    await waitFor(() =>
      expect(panel.textContent).toContain('Enter why these requests are legitimate.')
    )
    await waitFor(() => expect(document.activeElement?.tagName).toBe('TEXTAREA'))
    await expectNoA11yViolations(panel)
  })
})

describe('the load-error state of the view blocks', () => {
  const disabledControl = (el: Element) =>
    (el as HTMLInputElement).disabled || el.getAttribute('aria-disabled') === 'true'

  it.each([
    ['view-table', TableError, 'Filter resources'],
    ['view-card', CardError, 'Filter applications'],
    ['view-template-browser', TemplateBrowserError, 'Search templates'],
    ['view-file-browser', FileBrowserError, 'Filter files'],
    ['view-events-explorer', EventsExplorerError, 'Filter events']
  ])(
    '%s keeps its filter in place and disabled, Download CSV disabled and Refresh live',
    async (_name, variant, filter) => {
      const view = render(variant)
      const field = await waitFor(() => {
        const found = view.container.querySelector(`[aria-label="${filter}"]`)
        expect(found).not.toBeNull()
        return found as Element
      })
      const control = field.matches('input, textarea') ? field : field.querySelector('input')
      expect(disabledControl(control ?? field)).toBe(true)
      const download = view.queryByRole('button', { name: 'Download CSV' })
      if (download) expect(disabledControl(download)).toBe(true)
      const refresh = view.queryByRole('button', { name: 'Refresh' })
      if (refresh) expect(disabledControl(refresh)).toBe(false)
    }
  )
})

const ONE_WAY_BACK = new Set(['view-card', 'view-table'])

describe('the no-match state of the view blocks', () => {
  it.each([
    ['view-card', CardNoMatch, 'No matching applications', 'Clear filters'],
    ['view-table', TableNoMatch, 'No matching resources', 'Clear filters'],
    ['view-waf-tuning', WafTuningNoMatch, 'No matching rules', 'Clear filters'],
    ['view-rule-list', RuleListNoMatch, 'rule matches these filters', 'Clear filters'],
    [
      'view-events-explorer',
      EventsExplorerNoMatch,
      'No events match these filters',
      'Clear filters'
    ],
    ['view-file-browser', FileBrowserNoMatch, 'No matching files', 'Clear filters'],
    ['view-query-editor', QueryEditorNoMatch, 'No tables match “kubernetes”', 'Clear search']
  ])(
    '%s says nothing matches in a status region or list state, never empty or failed, and offers the way back',
    async (name, variant, title, action) => {
      const view = render(variant)
      const status = await waitFor(() => {
        const found = Array.from(
          view.container.querySelectorAll('[role="status"], [data-slot="list-state"]')
        ).find((node) => node.textContent?.includes(title))
        expect(found).toBeTruthy()
        return found as HTMLElement
      })
      expect(view.container.querySelector('[role="alert"]')).toBeNull()
      if (action) {
        const clear = Array.from(status.querySelectorAll('button')).find(
          (button) => labelOf(button) === action
        )
        expect(clear).toBeTruthy()
        const clears = Array.from(view.container.querySelectorAll('button')).filter(
          (button) => labelOf(button) === action
        )
        if (ONE_WAY_BACK.has(name)) expect(clears).toHaveLength(1)
      }
    }
  )

  it('view-file-browser keeps its toolbar and marks the table busy on the first load', async () => {
    const view = render(FileBrowserLoading)
    await waitFor(() => expect(view.container.querySelector('[aria-busy="true"]')).not.toBeNull())
    expect(view.container.querySelector('[aria-label="Filter files"]')).not.toBeNull()
    expect(view.container.textContent).not.toContain('This folder is empty')
    expect(view.container.querySelector('[role="alert"]')).toBeNull()
  })
})
