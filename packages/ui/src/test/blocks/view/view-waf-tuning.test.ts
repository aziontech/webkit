import { fireEvent, render, waitFor } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'

import WafAllow from '../../../../blocks/view/view-waf-tuning/variants/allow.vue'
import WafAllowError from '../../../../blocks/view/view-waf-tuning/variants/allow-error.vue'
import ViewWafTuning from '../../../../blocks/view/view-waf-tuning/view-waf-tuning.vue'
import { useShortcutList } from '../../../composables/use-shortcuts'
import { useToastRegion } from '../../toast-region'

const labelOf = (button: Element) => {
  const copy = button.cloneNode(true) as Element
  copy.querySelectorAll('[aria-hidden="true"]').forEach((node) => node.remove())
  return copy.textContent?.trim() ?? ''
}

useToastRegion()

describe('view/view-waf-tuning block', () => {
  it('renames its heading, search and columns through labels', () => {
    const view = render(ViewWafTuning, {
      props: {
        labels: {
          title: 'Ajuste',
          searchAriaLabel: 'Buscar requisições',
          columnThreat: 'Ameaça'
        }
      }
    })
    expect(view.container.textContent).toContain('Ajuste')
    expect(view.getByRole('textbox', { name: 'Buscar requisições' })).toBeTruthy()
    expect(view.container.textContent).toContain('Ameaça')
    expect(view.container.textContent).toContain('Export to CSV')
  })

  it('says No matching rules with Clear search for a search miss', async () => {
    const view = render(ViewWafTuning)
    await fireEvent.update(
      view.getByRole('textbox', { name: 'Search matched requests' }),
      'kubernetes'
    )
    await waitFor(() => expect(view.getByText('No matching rules')).toBeTruthy())
    expect(view.queryByText('No rule reaches the minimum')).toBeNull()
    await fireEvent.click(view.getByRole('button', { name: 'Clear search' }))
    await waitFor(() => expect(view.queryByText('No matching rules')).toBeNull())
  })

  it('asks for the reason with no stray placeholder (Allow)', async () => {
    render(WafAllow)
    const reason = await waitFor(() => document.body.querySelector('textarea')!)
    expect(reason.getAttribute('placeholder') ?? '').toBe('')
    expect(reason.value).toBe('')
  })

  it('keeps the submitted reason after a failed allow (AllowError)', async () => {
    render(WafAllowError)
    const reason = await waitFor(() => document.body.querySelector('textarea')!)
    expect(reason.value).toMatch(/\S/)
  })

  it('focuses Search matched requests on / with nothing focused', async () => {
    const view = render(ViewWafTuning)
    const field = await waitFor(() =>
      view.getByRole('textbox', { name: 'Search matched requests' })
    )
    ;(document.activeElement as HTMLElement | null)?.blur()
    await fireEvent.keyDown(document.body, { key: '/' })
    await waitFor(() => expect(document.activeElement).toBe(field))
    expect(field.getAttribute('aria-keyshortcuts')).toBe('/')
  })

  it('reads Allow selected while nothing is checked', () => {
    const view = render(ViewWafTuning)
    const allow = view.getByRole('button', { name: 'Allow selected' })
    expect(allow.hasAttribute('disabled')).toBe(true)
  })

  it('shows a danger alert when the matches fail to load and Retry emits retry', async () => {
    const view = render(ViewWafTuning, {
      props: { error: "Couldn't load the matched requests. Check your connection and retry." }
    })
    expect(view.container.textContent).toContain("Couldn't load the matched requests.")
    expect(view.queryByText('SQL injection')).toBeNull()
    await fireEvent.click(view.getByRole('button', { name: 'Retry' }))
    const [event] = view.emitted('retry')![0] as [MouseEvent]
    expect(event).toBeInstanceOf(MouseEvent)
  })

  it('renders the matches it is given instead of the sample, and names the range when none match', async () => {
    const view = render(ViewWafTuning, {
      props: {
        matches: [
          {
            ruleId: '2001',
            threat: 'Path traversal',
            hits: 512,
            ips: ['192.0.2.9'],
            countries: ['United States'],
            paths: ['/files']
          }
        ]
      }
    })
    expect(view.getByText('Path traversal')).toBeTruthy()
    expect(view.queryByText('SQL injection')).toBeNull()
    await view.rerender({ matches: [] })
    expect(await view.findByText('No matches in the last 24 hours')).toBeTruthy()
    expect(view.getByRole('combobox', { name: 'Time range' })).toBeTruthy()
    await fireEvent.click(view.getByRole('button', { name: 'Show the last 7 days' }))
    expect(view.emitted('update:range')?.at(-1)).toEqual(['7d'])
  })

  it('emits refresh from the Refresh button', async () => {
    const view = render(ViewWafTuning)
    await fireEvent.click(view.getByRole('button', { name: 'Refresh matched requests' }))
    const [event] = view.emitted('refresh')![0] as [MouseEvent]
    expect(event).toBeInstanceOf(MouseEvent)
  })

  it('emits allow with the checked rules and the reason, then closes when allowing ends', async () => {
    const view = render(ViewWafTuning, {
      props: { defaultSelectedKeys: ['1005', '1201'], defaultOpen: true }
    })
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).not.toBeNull())
    const dialog = document.querySelector('[role="dialog"]') as HTMLElement
    await fireEvent.update(dialog.querySelector('textarea')!, 'Search accepts quotes.')
    const submit = Array.from(dialog.querySelectorAll('button')).find(
      (button) => labelOf(button) === 'Allow rules'
    ) as HTMLButtonElement
    await fireEvent.click(submit)
    const [event, payload] = view.emitted('allow')![0] as [
      Event,
      { matches: { ruleId: string }[]; reason: string }
    ]
    expect(event).toBeInstanceOf(Event)
    expect(payload.matches.map((match) => match.ruleId).sort()).toEqual(['1005', '1201'])
    expect(payload.reason).toBe('Search accepts quotes.')
    await view.rerender({ allowing: true })
    await view.rerender({ allowing: false })
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).toBeNull(), {
      timeout: 3000
    })
    await waitFor(() => expect(document.body.textContent).toContain('6 allowed rules created.'))
  })
})

describe('view/view-waf-tuning shortcut list (A8-B04-10)', () => {
  it('lists the / shortcut with the current labels, also after they change', async () => {
    const labels = ref({ searchShortcut: 'Focus search' })
    let listed: () => string[] = () => []
    render(
      defineComponent({
        setup: () => {
          const { groups } = useShortcutList()
          listed = () => groups.value.flatMap((group) => group.items.map((item) => item.label))
          return () => h(ViewWafTuning, { labels: labels.value })
        }
      })
    )
    await waitFor(() => expect(listed()).toContain('Focus search'))
    labels.value = { searchShortcut: 'Buscar solicitações' }
    await nextTick()
    expect(listed()).toContain('Buscar solicitações')
    expect(listed()).not.toContain('Focus search')
  })
})
