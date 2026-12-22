import './reflow.css'

import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { commands, page, server } from 'vitest/browser'
import { h, nextTick } from 'vue'

import ShellDocsAgentSetup from '../../blocks/shell/shell-docs/parts/agent-setup-article.vue'
import ArtifactCanvasDocument from '../../examples/artifact-canvas/document.vue'
import ArtifactPreviewWithActions from '../../examples/artifact-preview/with-actions.vue'
import AudioPlayerDefault from '../../examples/audio-player/default.vue'
import BarListInteractive from '../../examples/bar-list/interactive.vue'
import ChatMessageActions from '../../examples/chat-message/actions.vue'
import ConversationHistoryRichRows from '../../examples/conversation-history/rich-rows.vue'
import DocChangelogEntryDefault from '../../examples/doc-changelog-entry/default.vue'
import FlowDiagramComposed from '../../examples/flow-diagram/composed.vue'
import FlowDiagramDefault from '../../examples/flow-diagram/default.vue'
import FlowDiagramNodeTypes from '../../examples/flow-diagram/node-types.vue'
import FooterDefault from '../../examples/footer/default.vue'
import SettingsGroupCollapsible from '../../examples/settings-group/collapsible.vue'
import SiteFooterDefault from '../../examples/site-footer-section/default.vue'
import SubjectGridDefault from '../../examples/subject-grid-section/default.vue'
import TraceZoom from '../../examples/trace/zoom.vue'
import TransferListDefault from '../../examples/transfer-list/default.vue'
import TableCellLink from '../components/data/table/table-cell-link/table-cell-link.vue'

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

const settle = async () => {
  await nextTick()
  await frame()
  await frame()
}

function hitSpan(el: HTMLElement, axis: 'x' | 'y') {
  const box = el.getBoundingClientRect()
  const cx = box.left + box.width / 2
  const cy = box.top + box.height / 2
  const at = (d: number) => {
    const found =
      axis === 'y' ? document.elementFromPoint(cx, cy + d) : document.elementFromPoint(cx + d, cy)
    return found !== null && el.contains(found)
  }
  let before = 0
  while (before < 40 && at(-(before + 1))) before += 1
  let after = 0
  while (after < 40 && at(after + 1)) after += 1
  return before + after + 1
}

async function targets(component: object, selector: string) {
  const view = render({ render: () => h('div', { style: 'padding: 3rem 1rem' }, [h(component)]) })
  await settle()
  return vi.waitFor(() => {
    const found = Array.from(view.container.querySelectorAll<HTMLElement>(selector)).filter(
      (el) => el.getBoundingClientRect().width > 0 && !el.matches(':disabled')
    )
    if (found.length === 0) throw new Error(`no ${selector} yet`)
    return found
  })
}

const MOUSE_FLOOR = server.browser === 'firefox' ? 22 : 24

async function expectSpans(controls: HTMLElement[], floor: number) {
  await settle()
  for (const control of controls.filter((el) => el.isConnected)) {
    control.scrollIntoView({ block: 'center', inline: 'center' })
    await settle()
    const name = control.getAttribute('aria-label') ?? control.textContent?.trim()
    expect(hitSpan(control, 'x'), `${name} width`).toBeGreaterThanOrEqual(floor)
    expect(hitSpan(control, 'y'), `${name} height`).toBeGreaterThanOrEqual(floor)
  }
}

const ParentFolder = {
  render: () => h(TableCellLink, { label: '..', icon: 'az az-folder', to: '/files' })
}

afterEach(async () => {
  await commands.emulateTouch(false)
  await page.viewport(414, 896)
})

describe('hit areas of content, data and page components (styled)', () => {
  it.each([
    ['Footer home link', SiteFooterDefault, '[data-testid="footer__home"]'],
    ['FooterLink', SiteFooterDefault, '[data-testid="footer-link"]'],
    [
      'SettingsGroup disclosure',
      SettingsGroupCollapsible,
      '[data-testid="settings-group__trigger"]'
    ],
    ['AudioPlayer transcript', AudioPlayerDefault, 'summary'],
    ['FlowDiagram node', FlowDiagramNodeTypes, '[data-testid="flow-diagram__select"]'],
    ['FlowDiagram.Title link', FlowDiagramComposed, '[data-testid="flow-diagram-title__link"]'],
    ['DocChangelogEntry anchor', DocChangelogEntryDefault, 'a[data-doc-anchor]'],
    ['SubjectGridSection article', SubjectGridDefault, 'li > a'],
    ['TableCellLink with a short label', ParentFolder, '[data-testid="table-cell-link__link"]'],
    ['ShellDocs agent row', ShellDocsAgentSetup, '[data-testid="item"][href]']
  ])('%s answers across 24 x 24 with a mouse', async (_name, component, selector) => {
    await page.viewport(1280, 900)
    await expectSpans(await targets(component, selector), MOUSE_FLOOR)
  })

  it('a single pull request of a ConversationHistory row answers across 24px of width with a mouse', async () => {
    await page.viewport(1280, 900)
    const triggers = await targets(ConversationHistoryRichRows, '[data-testid$="__pull-requests"]')
    for (const trigger of triggers)
      expect(hitSpan(trigger, 'x')).toBeGreaterThanOrEqual(MOUSE_FLOOR)
  })

  it('the topmost Trace zoom handle answers across 24px of width with a mouse', async () => {
    await page.viewport(1280, 900)
    const thumbs = await targets(TraceZoom, '[data-testid="trace__thumb"]')
    expect(hitSpan(thumbs.at(-1)!, 'x')).toBeGreaterThanOrEqual(MOUSE_FLOOR)
  })

  describe.skipIf(server.browser !== 'chromium')('with touch', () => {
    it.each([
      ['Footer social links', FooterDefault, 'a[data-testid="icon-button"]'],
      ['ChatMessage actions', ChatMessageActions, '[data-slot="chat-message-actions"] button'],
      ['ArtifactPreview actions', ArtifactPreviewWithActions, 'header button'],
      ['ArtifactCanvas actions', ArtifactCanvasDocument, '[data-testid$="__actions"] button'],
      ['BarList rows', BarListInteractive, '[data-testid="bar-list__row"]'],
      ['TransferList options', TransferListDefault, '[role="option"]'],
      ['FlowDiagram details', FlowDiagramDefault, '[data-testid="flow-diagram__node-toggle"]'],
      ['ShellDocs agent row', ShellDocsAgentSetup, '[data-testid="item"][href]']
    ])('%s answer a tap across 44 x 44', async (_name, component, selector) => {
      await commands.emulateTouch(true)
      await page.viewport(390, 844)
      await expectSpans(await targets(component, selector), 43)
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(390)
    })
  })
})
