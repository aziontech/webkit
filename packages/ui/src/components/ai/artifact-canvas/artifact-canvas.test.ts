import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { defineComponent, h, nextTick, ref } from 'vue'

import Default from '../../../../examples/artifact-canvas/default.vue'
import DocumentExample from '../../../../examples/artifact-canvas/document.vue'
import TableExample from '../../../../examples/artifact-canvas/table.vue'
import { announced } from '../../../test/announcer'
import { expectNoA11yViolations } from '../../../test/axe'
import { LOCALES } from '../../../test/locales'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import HoverCard from '../../overlay/hover-card'
import ArtifactCanvas, { type ArtifactCanvasType } from './artifact-canvas.vue'

afterEach(() => cleanup())

const versions = ['SELECT 1;', 'SELECT 2;', 'SELECT 3;']

function harness(props: Record<string, unknown> = {}) {
  const version = ref(0)
  const closes: Event[] = []
  const copies: string[] = []
  const canvas = ref<{ focus: () => void } | null>(null)
  const Host = defineComponent({
    setup: () => () =>
      h(
        ArtifactCanvas,
        {
          ref: canvas,
          title: 'top-orders.sql',
          meta: 'SQL',
          type: 'code',
          versions: versions.length,
          copyValue: versions[version.value],
          ...props,
          version: version.value,
          'onUpdate:version': (next: number) => (version.value = next),
          onClose: (event: Event) => closes.push(event),
          onCopy: (event: Event, value: string) => {
            if (event instanceof MouseEvent) copies.push(value)
          }
        },
        {
          default: ({ version: index }: { version: number }) =>
            h('pre', { 'data-version': index }, versions[index])
        }
      )
  })
  return { ...render(Host), version, closes, copies, canvas }
}

describe('ArtifactCanvas', () => {
  it('is a region named by its title with a named close, copy and content region', () => {
    const view = harness()
    expect(view.getByRole('region', { name: 'top-orders.sql' })).toHaveAttribute(
      'data-type',
      'code'
    )
    expect(view.getByRole('heading', { level: 2, name: 'top-orders.sql' })).toBeTruthy()
    expect(view.getByRole('button', { name: 'Close top-orders.sql' })).toBeTruthy()
    expect(view.getByRole('button', { name: 'Copy top-orders.sql' })).toBeTruthy()
    const content = view.getByRole('region', { name: 'top-orders.sql content' })
    expect(content).toHaveAttribute('tabindex', '0')
    expect(view.getByTestId('artifact-canvas')).toBeTruthy()
  })

  it('pages through versions and renders the slot with the version shown', async () => {
    const view = harness()
    expect(view.getByRole('group', { name: 'Artifact versions' })).toBeTruthy()
    expect(view.getByText('Version 1 of 3')).toBeTruthy()
    await userEvent.click(view.getByRole('button', { name: 'Next version' }))
    expect(view.version.value).toBe(1)
    expect(view.container.querySelector('pre')).toHaveAttribute('data-version', '1')
    expect(view.container.querySelector('pre')!.textContent).toBe('SELECT 2;')
  })

  it('hides the pager with one version and the toolbar when nothing goes in it', () => {
    const view = harness({ versions: 1, copyValue: '' })
    expect(view.queryByRole('group', { name: 'Artifact versions' })).toBeNull()
    expect(view.queryByTestId('artifact-canvas__toolbar')).toBeNull()
  })

  it('puts the actions in the header and draws no toolbar row with one version', () => {
    const view = harness({ versions: 1, copyValue: 'SELECT 1;' })
    expect(view.queryByTestId('artifact-canvas__toolbar')).toBeNull()
    expect(
      view.container.querySelector('header')!.contains(view.getByTestId('artifact-canvas__copy'))
    ).toBe(true)
  })

  it('offers Download with the title as file name', () => {
    const view = harness({ downloadHref: 'data:text/plain,SELECT', versions: 1 })
    const link = view.getByRole('link', { name: 'Download top-orders.sql' })
    expect(link).toHaveAttribute('download', 'top-orders.sql')
  })

  it('closes on Close and on Escape inside, but not on an Escape already handled', async () => {
    const view = harness()
    await userEvent.click(view.getByRole('button', { name: 'Close top-orders.sql' }))
    expect(view.closes).toHaveLength(1)
    expect(view.closes[0]).toBeInstanceOf(MouseEvent)
    const content = view.getByRole('region', { name: 'top-orders.sql content' })
    content.focus()
    await userEvent.keyboard('{Escape}')
    expect(view.closes).toHaveLength(2)
    expect(view.closes[1]).toBeInstanceOf(KeyboardEvent)
    const handled = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    handled.preventDefault()
    content.dispatchEvent(handled)
    expect(view.closes).toHaveLength(2)
  })

  it('lets Escape close the open Copy tooltip first, then the canvas', async () => {
    const view = harness()
    const tooltip = () => document.querySelector('[role="tooltip"][data-state="open"]')
    const copy = view.getByRole('button', { name: 'Copy top-orders.sql' })
    await userEvent.hover(copy)
    await expect.poll(tooltip).not.toBeNull()
    copy.focus()
    await userEvent.keyboard('{Escape}')
    expect(view.closes).toHaveLength(0)
    await expect.poll(tooltip).toBeNull()
    await userEvent.keyboard('{Escape}')
    expect(view.closes).toHaveLength(1)
  })

  it('lets Escape close an open hover card in the body first, inside a dialog too', async () => {
    const closes: Event[] = []
    const view = render({
      render: () =>
        h('div', { role: 'dialog', 'aria-label': 'Artifact' }, [
          h(
            ArtifactCanvas,
            { title: 'plan.md', onClose: (event: Event) => closes.push(event) },
            () =>
              h(HoverCard, { defaultOpen: true }, () => [
                h(HoverCard.Trigger, () => h('button', { type: 'button' }, 'Source')),
                h(HoverCard.Content, () => 'Azion documentation')
              ])
          )
        ])
    })
    view.getByRole('region', { name: 'plan.md content' }).focus()
    expect(await view.findByText('Azion documentation')).toBeTruthy()
    await userEvent.keyboard('{Escape}')
    expect(closes).toHaveLength(0)
    await userEvent.keyboard('{Escape}')
    expect(closes).toHaveLength(1)
  })

  it.each([
    ['Table', TableExample, 'cache-hits-by-country.csv'],
    ['Document', DocumentExample, 'cache-migration-plan.md']
  ])('closes and reopens the %s example, moving focus each way', async (_, example, title) => {
    const view = render(example)
    await userEvent.click(view.getByRole('button', { name: `Close ${title}` }))
    expect(view.queryByRole('region', { name: title })).toBeNull()
    expect(document.activeElement).toHaveAccessibleName(`Open ${title}`)
    await userEvent.keyboard('{Enter}')
    expect(document.activeElement).toBe(view.getByRole('heading', { level: 2, name: title }))
  })

  it('locks the pager and marks the body busy while streaming', async () => {
    const view = harness({ streaming: true })
    expect(view.getByRole('button', { name: 'Next version' })).toBeDisabled()
    expect(view.getByRole('region', { name: 'top-orders.sql content' })).toHaveAttribute(
      'aria-busy',
      'true'
    )
    expect(announced()).toContain('Generating a new version')
  })

  it('pulses the type icon only while streaming', async () => {
    const idle = harness()
    const still = idle.container.querySelector('header i')!
    expect(still.hasAttribute('data-streaming')).toBe(false)
    idle.unmount()
    const view = harness({ streaming: true })
    const icon = view.container.querySelector('header i')!
    expect(icon.hasAttribute('data-streaming')).toBe(true)
    expect(icon.classList.contains('data-[streaming]:animate-status-pulse')).toBe(true)
    expect(icon.classList.contains('motion-reduce:animate-none')).toBe(true)
  })

  it.each<[string, ArtifactCanvasType, string]>([
    ['top-orders.sql', 'code', 'az-sql'],
    ['cache-rules.json', 'code', 'az-json'],
    ['cache-migration-plan.md', 'document', 'az-markdown'],
    ['cache-hits.csv', 'table', 'az-table'],
    ['worker.ts', 'code', 'az-code'],
    ['Launch checklist', 'document', 'az-file']
  ])('marks %s (%s) with %s', (title, type, glyph) => {
    const { container } = render(ArtifactCanvas, { props: { title, type } })
    expect(container.querySelector('header i')!.classList.contains(glyph)).toBe(true)
  })

  it('focus() moves focus to the title', async () => {
    const view = harness()
    view.canvas.value!.focus()
    await nextTick()
    expect(document.activeElement).toBe(view.getByRole('heading', { name: 'top-orders.sql' }))
  })

  it('reads its strings from the locale catalog', () => {
    const view = render(ConfigProvider, {
      props: { locale: 'pt-BR', catalogs: LOCALES },
      slots: {
        default: () => h(ArtifactCanvas, { title: 'a.sql', versions: 2, copyValue: 'x' }, () => 'x')
      }
    })
    expect(view.getByRole('button', { name: 'Fechar a.sql' })).toBeTruthy()
    expect(view.getByRole('group', { name: 'Versões do artefato' })).toBeTruthy()
  })

  it('keeps Close at the inline end under rtl', () => {
    const host = document.createElement('div')
    host.dir = 'rtl'
    document.body.appendChild(host)
    const view = render(ArtifactCanvas, {
      container: host,
      props: { title: 'a.sql' },
      slots: { default: () => 'x' }
    })
    const header = view.container.querySelector('header')!
    expect(header.lastElementChild).toHaveAccessibleName('Close a.sql')
    const title = view.getByTestId('artifact-canvas__title')
    expect(title.hasAttribute('dir')).toBe(false)
    expect(getComputedStyle(title).direction).toBe('rtl')
    expect(title.querySelector('bdi')?.textContent).toBe('a.sql')
    host.remove()
  })

  it('closes and reopens in the example, returning focus each way, without axe violations', async () => {
    const view = render(Default)
    await expectNoA11yViolations(view.container as HTMLElement)
    expect(view.getByRole('separator', { name: 'Resize the artifact' })).toBeTruthy()
    await userEvent.click(view.getByRole('button', { name: 'Close top-orders.sql' }))
    expect(view.queryByRole('region', { name: 'top-orders.sql' })).toBeNull()
    expect(document.activeElement).toHaveAccessibleName('Open top-orders.sql')
    await userEvent.click(view.getByRole('button', { name: 'Open top-orders.sql' }))
    expect(document.activeElement).toBe(
      view.getByRole('heading', { level: 2, name: 'top-orders.sql' })
    )
  })

  describe('slot presence', () => {
    it('follows a v-if slot that appears and disappears after mount', async () => {
      const shown = ref(false)
      const { queryByTestId } = render({
        components: { ArtifactCanvas },
        setup: () => ({ shown }),
        template: `<ArtifactCanvas title="Report"><template v-if="shown" #actions><span data-testid="probe">Slotted</span></template></ArtifactCanvas>`
      })
      expect(queryByTestId('artifact-canvas__actions')).toBeNull()

      shown.value = true
      await nextTick()
      expect(queryByTestId('artifact-canvas__actions')).not.toBeNull()
      expect(queryByTestId('probe')).not.toBeNull()

      shown.value = false
      await nextTick()
      expect(queryByTestId('artifact-canvas__actions')).toBeNull()
      expect(queryByTestId('probe')).toBeNull()
    })
  })

  describe('test ids', () => {
    it('lets a consumer data-testid win over the fallback', () => {
      const { getByTestId, queryByTestId } = render(ArtifactCanvas, {
        props: { title: 'Report' },
        attrs: { 'data-testid': 'canvas' }
      })
      expect(getByTestId('canvas')).toBeInTheDocument()
      expect(getByTestId('canvas__title')).toBeInTheDocument()
      expect(queryByTestId('artifact-canvas')).toBeNull()
    })
  })
})
