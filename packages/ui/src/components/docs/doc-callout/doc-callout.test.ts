import '../../../test/reflow.css'

import { fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'

import Check from '../../../../examples/doc-callout/check.vue'
import DangerExample from '../../../../examples/doc-callout/danger.vue'
import Default from '../../../../examples/doc-callout/default.vue'
import Info from '../../../../examples/doc-callout/info.vue'
import Prose from '../../../../examples/doc-callout/prose.vue'
import Tip from '../../../../examples/doc-callout/tip.vue'
import Warning from '../../../../examples/doc-callout/warning.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import DocProse from '../doc-prose/doc-prose.vue'
import DocCallout from './doc-callout.vue'

const VARIANTS = [
  { variant: 'note', severity: 'info', icon: 'az az-circle-info', neutral: false },
  { variant: 'info', severity: 'info', icon: 'az az-circle-info', neutral: true },
  { variant: 'tip', severity: 'info', icon: 'az az-lightbulb', neutral: true },
  { variant: 'check', severity: 'success', icon: 'az az-circle-check', neutral: false },
  { variant: 'warning', severity: 'warning', icon: 'az az-triangle-alert', neutral: false },
  { variant: 'danger', severity: 'danger', icon: 'az az-circle-x', neutral: false }
] as const

describe('DocCallout', () => {
  describe('rendering & testid', () => {
    it('renders the copy with the derived testid', () => {
      const { getByTestId, getByText } = render(DocCallout, {
        slots: { default: 'Warm-up is per location.' }
      })
      expect(getByTestId('doc-callout')).toBeInTheDocument()
      expect(getByText('Warm-up is per location.')).toBeInTheDocument()
    })

    it('lets a consumer-supplied data-testid win', () => {
      const { getByTestId, queryByTestId } = render(DocCallout, {
        attrs: { 'data-testid': 'first-deploy-caveat' },
        slots: { default: 'Copy.' }
      })
      expect(getByTestId('first-deploy-caveat')).toBeInTheDocument()
      expect(queryByTestId('doc-callout')).not.toBeInTheDocument()
    })

    it('falls back to the label prop when the slot is empty', () => {
      const { getByText } = render(DocCallout, { props: { label: 'Fallback copy.' } })
      expect(getByText('Fallback copy.')).toBeInTheDocument()
    })
  })

  describe('static note (OD-1129-2)', () => {
    it.each(VARIANTS)('$variant is a static note, never a live region', ({ variant }) => {
      const { getByTestId } = render(DocCallout, {
        props: { variant },
        slots: { default: 'Copy.' }
      })
      expect(getByTestId('doc-callout')).toHaveAttribute('role', 'note')
    })

    it.each([
      ['note', 'Note'],
      ['info', 'Info'],
      ['tip', 'Tip'],
      ['check', 'Check'],
      ['warning', 'Warning'],
      ['danger', 'Danger']
    ] as const)('%s reads its type word before the copy', (variant, word) => {
      const { getByTestId } = render(DocCallout, {
        props: { variant },
        slots: { default: 'Warm-up is per location.' }
      })
      const type = getByTestId('doc-callout__type')
      expect(type).toHaveClass('sr-only')
      expect(type).toMatchTextContent(`${word}:`)
      expect(getByTestId('doc-callout')).toMatchTextContent(`${word}: Warm-up is per location.`)
    })

    it('lets a consumer role win', () => {
      const { getByTestId } = render(DocCallout, {
        attrs: { role: 'status' },
        slots: { default: 'Copy.' }
      })
      expect(getByTestId('doc-callout')).toHaveAttribute('role', 'status')
    })
  })

  describe('layout (styled)', () => {
    it('keeps a Markdown paragraph on its icon line, behind the hidden type word', () => {
      const { container, getByText } = render(DocCallout, {
        props: { variant: 'note' },
        slots: {
          default:
            '<span class="block pt-(--spacing-xs) first:pt-0">A first deploy takes about a minute.</span>'
        }
      })
      const paragraph = getByText('A first deploy takes about a minute.')
      const icon = container.querySelector('i[aria-hidden="true"]')!.getBoundingClientRect()
      const line = paragraph.getBoundingClientRect()

      expect(getComputedStyle(paragraph).paddingTop).toBe('0px')
      expect(
        Math.abs(icon.top + icon.height / 2 - (line.top + line.height / 2))
      ).toBeLessThanOrEqual(2)
    })
  })

  describe('block content', () => {
    it('keeps a paragraph and a list inside the copy once the server markup is parsed as HTML', async () => {
      // MDX asides arrive as server-rendered markup; a copy region that is a p would be
      // closed by the parser at the ul, pushing the list beside the text (see Alert).
      const app = createSSRApp({
        render: () =>
          h(DocCallout, { variant: 'note' }, () => [
            h('p', 'It will be necessary to take the following actions:'),
            h('ul', [
              h('li', 'Migrate to the new chain.'),
              h('li', 'No action for other variants.')
            ])
          ])
      })
      const html = await renderToString(app)
      const doc = new DOMParser().parseFromString(html, 'text/html')
      const content = doc.querySelector('[data-testid="doc-callout__content"]')

      expect(content).not.toBeNull()
      expect(content?.querySelector('p')).not.toBeNull()
      expect(content?.querySelector('ul')).not.toBeNull()
      expect(content?.querySelectorAll('li')).toHaveLength(2)
    })
  })

  describe('variants', () => {
    it.each(VARIANTS)('variant=$variant resolves severity $severity and its glyph', (entry) => {
      const { getByTestId, container } = render(DocCallout, {
        props: { variant: entry.variant },
        slots: { default: 'Copy.' }
      })
      const root = getByTestId('doc-callout')
      expect(root.getAttribute('data-variant')).toBe(entry.variant)
      expect(container.querySelector(`i.${entry.icon.split(' ').join('.')}`)).toBeInTheDocument()
    })

    it('draws no two variants alike', () => {
      const looks = VARIANTS.map((entry) => {
        const { getByTestId, container, unmount } = render(DocCallout, {
          props: { variant: entry.variant },
          slots: { default: 'Copy.' }
        })
        const root = getByTestId('doc-callout')
        const look = [
          root.getAttribute('data-severity') ??
            container.querySelector('[data-severity]')?.getAttribute('data-severity'),
          root.hasAttribute('data-neutral'),
          container.querySelector('i')?.className
        ].join('|')
        unmount()
        return look
      })
      expect(new Set(looks).size).toBe(VARIANTS.length)
    })

    it.each(VARIANTS)('variant=$variant pins the calm surface and its severity mark', (entry) => {
      const { getByTestId } = render(DocCallout, {
        props: { variant: entry.variant },
        slots: { default: 'Copy.' }
      })
      const root = getByTestId('doc-callout')
      expect(root.classList.contains('bg-(--bg-surface)!')).toBe(true)
      const mark = entry.neutral
        ? 'data-[neutral]:[&_i[aria-hidden=true]]:text-(--primary)!'
        : `data-[severity=${entry.severity}]:[&_i[aria-hidden=true]]:text-(--${entry.severity}-mark)!`
      expect([...root.classList].some((name) => name.endsWith(mark))).toBe(true)
    })

    it('marks only the info and tip variants as neutral', () => {
      for (const entry of VARIANTS) {
        const { getByTestId, unmount } = render(DocCallout, {
          props: { variant: entry.variant },
          slots: { default: 'Copy.' }
        })
        const root = getByTestId('doc-callout')
        expect(root.hasAttribute('data-neutral')).toBe(entry.neutral)
        unmount()
      }
    })

    it('falls back to note for an unknown variant', () => {
      const { getByTestId, container } = render(DocCallout, {
        // @ts-expect-error — deliberately out of the union, to pin the runtime fallback
        props: { variant: 'nonsense' },
        slots: { default: 'Copy.' }
      })
      expect(getByTestId('doc-callout').hasAttribute('data-neutral')).toBe(false)
      expect(container.querySelector('i.az.az-circle-info')).toBeInTheDocument()
    })
  })

  describe('examples', () => {
    it.each([
      ['Default', Default, 'note'],
      ['Info', Info, 'info'],
      ['Tip', Tip, 'tip'],
      ['Check', Check, 'check'],
      ['Warning', Warning, 'warning'],
      ['Danger', DangerExample, 'danger']
    ])('renders the %s example with its variant', (_name, Example, variant) => {
      const { getByTestId } = render(Example)
      expect(getByTestId('doc-callout').getAttribute('data-variant')).toBe(variant)
    })

    it('keeps the paragraph and the list of the Prose example inside the copy', () => {
      const { getByTestId } = render(Prose)
      const content = getByTestId('doc-callout__content')
      expect(getByTestId('doc-callout').getAttribute('data-variant')).toBe('warning')
      expect(content.querySelector('p')).not.toBeNull()
      expect(content.querySelectorAll('li')).toHaveLength(2)
    })
  })

  describe('the DocProse contract', () => {
    it('marks itself as a block and as chrome', () => {
      const { getByTestId } = render(DocCallout, { slots: { default: 'Copy.' } })
      const root = getByTestId('doc-callout')
      expect(root.hasAttribute('data-doc-block')).toBe(true)
      expect(root.hasAttribute('data-doc-chrome')).toBe(true)
    })
  })

  describe('the inline command copies', () => {
    afterEach(() => {
      vi.unstubAllGlobals()
    })

    const stubClipboard = () => {
      const writeText = vi.fn().mockResolvedValue(undefined)
      vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } })
      return writeText
    }
    const copyTip = () => document.body.querySelector('[data-testid="doc-callout__copy-tip"]')

    it('copies the whole command on click with a brief Copied', async () => {
      const writeText = stubClipboard()
      const { getByText } = render(Tip)
      await fireEvent.click(getByText('azion deploy --local'))
      expect(writeText).toHaveBeenCalledWith('azion deploy --local')
      await waitFor(() => expect(copyTip()?.textContent).toBe('Copied'))
      const regions = document.body.querySelectorAll('[data-azion-announcer]')
      expect(regions).toHaveLength(1)
      expect(regions[0]?.textContent).toBe('Copied')
    })

    it('reaches the command with Tab and copies it with Enter', async () => {
      const writeText = stubClipboard()
      const { getByRole } = render(Tip)
      const chip = getByRole('button', { name: 'Copy azion deploy --local' })
      chip.focus()
      await fireEvent.keyDown(chip, { key: 'Enter' })
      expect(writeText).toHaveBeenCalledWith('azion deploy --local')
    })

    it('handles a callout chip once when the callout sits in DocProse', async () => {
      const writeText = stubClipboard()
      const { getByText } = render({
        components: { DocProse, DocCallout },
        template:
          '<DocProse><p>Intro.</p><DocCallout variant="tip">Run <code>azion link</code>.</DocCallout></DocProse>'
      })
      await fireEvent.click(getByText('azion link'))
      expect(writeText).toHaveBeenCalledTimes(1)
      await waitFor(() => expect(document.body.querySelectorAll('[role="tooltip"]').length).toBe(1))
    })
  })

  describe('accessibility', () => {
    it('has no violations on the default render', async () => {
      const { container } = render(Default)
      await expectNoA11yViolations(container)
    })

    it.each([
      ['Info', Info],
      ['Tip', Tip],
      ['Check', Check],
      ['Warning', Warning],
      ['Danger', DangerExample],
      ['Prose', Prose]
    ])('has no violations on the %s example', async (_name, Example) => {
      const { container } = render(Example)
      await expectNoA11yViolations(container)
    })
  })
})
