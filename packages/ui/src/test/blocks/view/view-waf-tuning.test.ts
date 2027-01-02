import { fireEvent, render, waitFor } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { defineComponent, h } from 'vue'

import { sampleMatches } from '../../../../blocks/view/view-waf-tuning/sample'
import WafAllow from '../../../../blocks/view/view-waf-tuning/variants/allow.vue'
import WafAllowError from '../../../../blocks/view/view-waf-tuning/variants/allow-error.vue'
import ViewWafTuning from '../../../../blocks/view/view-waf-tuning/view-waf-tuning.vue'
import { useShortcutList } from '../../../composables/use-shortcuts'
import { useToastRegion } from '../../toast-region'

const viewWafTuningProps = { matches: sampleMatches }

const labelOf = (button: Element) => {
  const copy = button.cloneNode(true) as Element
  copy.querySelectorAll('[aria-hidden="true"]').forEach((node) => node.remove())
  return copy.textContent?.trim() ?? ''
}

useToastRegion()

describe('view/view-waf-tuning block', () => {
  it('renames its heading, filter and columns through labels', () => {
    const view = render(ViewWafTuning, {
      props: {
        ...viewWafTuningProps,
        labels: {
          title: 'Ajuste',
          searchAriaLabel: 'Filtrar requisições',
          columnThreat: 'Ameaça'
        }
      }
    })
    expect(view.container.textContent).toContain('Ajuste')
    expect(view.getByRole('combobox', { name: 'Filtrar requisições' })).toBeTruthy()
    expect(view.container.textContent).toContain('Ameaça')
    expect(view.container.textContent).toContain('Download CSV')
  })

  it('says No matching rules with one Clear filters for a filter miss', async () => {
    const view = render(ViewWafTuning, { props: viewWafTuningProps })
    await userEvent.type(
      view.getByRole('combobox', { name: 'Filter matched requests' }),
      'kubernetes{Enter}'
    )
    await waitFor(() => expect(view.getByText('No matching rules')).toBeTruthy())
    expect(view.getByText('Nothing matches these filters.')).toBeTruthy()
    expect(view.queryByText('No rule reaches the minimum')).toBeNull()
    expect(view.getAllByRole('button', { name: 'Clear filters' })).toHaveLength(1)
    await fireEvent.click(view.getByRole('button', { name: 'Clear filters' }))
    await waitFor(() => expect(view.queryByText('No matching rules')).toBeNull())
  })

  it('opens with the free-text filter of defaultSearch (NoMatch)', async () => {
    const view = render(ViewWafTuning, {
      props: { ...viewWafTuningProps, defaultSearch: 'kubernetes' }
    })
    await waitFor(() => expect(view.getByText('No matching rules')).toBeTruthy())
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

  it('focuses Filter matched requests on / with nothing focused', async () => {
    const view = render(ViewWafTuning, { props: viewWafTuningProps })
    const field = await waitFor(() =>
      view.getByRole('combobox', { name: 'Filter matched requests' })
    )
    ;(document.activeElement as HTMLElement | null)?.blur()
    await fireEvent.keyDown(document.body, { key: '/' })
    await waitFor(() => expect(document.activeElement).toBe(field))
  })

  it('reads Allow selected while nothing is checked', () => {
    const view = render(ViewWafTuning, { props: viewWafTuningProps })
    const allow = view.getByRole('button', { name: 'Allow selected' })
    expect(allow.hasAttribute('disabled')).toBe(true)
  })

  it('shows a danger alert when the matches fail to load and Try again emits retry', async () => {
    const view = render(ViewWafTuning, {
      props: { error: 'Could not load the matched requests. Check your connection and retry.' }
    })
    expect(view.container.textContent).toContain('Could not load the matched requests.')
    expect(view.queryByText('SQL injection')).toBeNull()
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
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
    const view = render(ViewWafTuning, { props: viewWafTuningProps })
    await fireEvent.click(view.getByRole('button', { name: 'Refresh matched requests' }))
    const [event] = view.emitted('refresh')![0] as [MouseEvent]
    expect(event).toBeInstanceOf(MouseEvent)
  })

  it('emits allow with the checked rules and the reason, then closes when allowing ends', async () => {
    const view = render(ViewWafTuning, {
      props: { ...viewWafTuningProps, defaultSelectedKeys: ['1005', '1201'], defaultOpen: true }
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

  it('counts the rules it allowed when the app drops their matches as the request ends', async () => {
    const view = render(ViewWafTuning, {
      props: { matches: sampleMatches, defaultSelectedKeys: ['1015'], defaultOpen: true }
    })
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).not.toBeNull())
    const dialog = document.querySelector('[role="dialog"]') as HTMLElement
    await fireEvent.update(dialog.querySelector('textarea')!, 'Internal scanner.')
    const submit = Array.from(dialog.querySelectorAll('button')).find(
      (button) => labelOf(button) === 'Allow rules'
    ) as HTMLButtonElement
    await fireEvent.click(submit)
    await view.rerender({ allowing: true })
    await view.rerender({
      allowing: false,
      matches: sampleMatches.filter((match) => match.ruleId !== '1015')
    })
    await waitFor(() => expect(document.body.textContent).toContain('2 allowed rules created.'))
    expect(view.container.textContent).not.toContain('Unwanted access')
  })
})

describe('view/view-waf-tuning shortcut list (A8-B04-10)', () => {
  it('lists the / shortcut of its filter once', async () => {
    let listed: () => string[] = () => []
    render(
      defineComponent({
        setup: () => {
          const { groups } = useShortcutList()
          listed = () => groups.value.flatMap((group) => group.items.map((item) => item.label))
          return () => h(ViewWafTuning, viewWafTuningProps)
        }
      })
    )
    await waitFor(() => expect(listed()).toContain('Focus search'))
    expect(listed().filter((label) => label === 'Focus search')).toHaveLength(1)
  })
})

describe('view/view-waf-tuning filter, export and selection (A9-B07-14, A9-B07-15)', () => {
  const isOff = (el: Element) => (el as HTMLButtonElement).disabled

  it('turns the filter, Minimum hits and the actions off when the matches fail to load', () => {
    const view = render(ViewWafTuning, {
      props: { matches: sampleMatches, error: 'Failed.', defaultSelectedKeys: ['1015'] }
    })
    expect(isOff(view.getByRole('combobox', { name: 'Filter matched requests' }))).toBe(true)
    expect(isOff(view.getByLabelText('Minimum hits'))).toBe(true)
    expect(isOff(view.getByRole('button', { name: 'Allow 1 selected' }))).toBe(true)
    expect(isOff(view.getByRole('button', { name: 'Refresh matched requests' }))).toBe(false)
  })

  it('turns Download CSV off when the filter matches no rule', () => {
    const view = render(ViewWafTuning, {
      props: { ...viewWafTuningProps, defaultSearch: 'kubernetes' }
    })
    expect(isOff(view.getByRole('button', { name: 'Download CSV' }))).toBe(true)
  })

  it('keeps the checked rules when Minimum hits rises above them', async () => {
    const view = render(ViewWafTuning, {
      props: { matches: sampleMatches, defaultSelectedKeys: ['1302'] }
    })
    const minimum = view.getByLabelText('Minimum hits')
    await fireEvent.update(minimum, '1000')
    await fireEvent.blur(minimum)
    await waitFor(() =>
      expect(view.container.querySelector('table')!.textContent).not.toContain('1302')
    )
    await fireEvent.click(view.getByRole('button', { name: 'Allow 1 selected' }))
    const dialog = await waitFor(() => document.querySelector<HTMLElement>('[role="dialog"]')!)
    expect(dialog.textContent).toContain('1302')
  })

  it('does not advise widening the widest range', async () => {
    const widest = render(ViewWafTuning, { props: { matches: [], range: '7d' } })
    await waitFor(() =>
      expect(widest.container.textContent).toContain(
        'in the last 7 days. Come back as traffic arrives.'
      )
    )
    widest.unmount()
    const shorter = render(ViewWafTuning, { props: { matches: [], range: '24h' } })
    await waitFor(() => expect(shorter.container.textContent).toContain('Widen the time range'))
  })
})

describe('view/view-waf-tuning with no data passed', () => {
  it('shows the empty state, never the sample', async () => {
    const view = render(ViewWafTuning)
    await waitFor(() => expect(view.container.textContent).toContain('No matches in the'))
    expect(view.container.textContent).not.toContain('SQL injection')
  })
})
