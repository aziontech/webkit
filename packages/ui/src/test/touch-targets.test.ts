import './reflow.css'

import { fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { commands, page, server } from 'vitest/browser'
import { h, nextTick } from 'vue'

import AiChatDrawer from '../../blocks/ai/ai-chat-drawer/variants/long-thread.vue'
import StateErrorPage from '../../blocks/state/state-error-page/variants/server-error.vue'
import AccordionDefault from '../../examples/accordion/default.vue'
import AppHeaderWithAccount from '../../examples/app-header/with-account.vue'
import AppLayoutDefault from '../../examples/app-layout/default.vue'
import AppLayoutSplitPanelSide from '../../examples/app-layout/split-panel-side.vue'
import ArticleBodyDefault from '../../examples/article-body-section/default.vue'
import ArticleHighlightAutoplay from '../../examples/article-highlight-section/autoplay.vue'
import AudioPlayerDefault from '../../examples/audio-player/default.vue'
import BrowserFrameDefault from '../../examples/browser-frame/default.vue'
import ButtonGroupDefault from '../../examples/button-group/default.vue'
import ChartTooltipTotal from '../../examples/chart/tooltip-total.vue'
import ChartCardResizable from '../../examples/chart-card/resizable.vue'
import ChartCardWithControls from '../../examples/chart-card/with-controls.vue'
import ChipSelectable from '../../examples/chip/selectable.vue'
import CitationDefault from '../../examples/citation/default.vue'
import CliTerminalDefault from '../../examples/cli-terminal-section/default.vue'
import ClientQuotesDefault from '../../examples/client-quotes-section/default.vue'
import ClosingAudiences from '../../examples/closing-call-to-action-section/audiences.vue'
import CodeBlockUnevenTabs from '../../examples/code-block/uneven-tabs.vue'
import ColorSwatchPickerDefault from '../../examples/color-swatch-picker/default.vue'
import CompetitorComparisonDefault from '../../examples/competitor-comparison-section/default.vue'
import ConsoleMockupLibrary from '../../examples/console-mockup/library.vue'
import ConsoleShowcaseDefault from '../../examples/console-showcase-section/default.vue'
import ContributionGraphDefault from '../../examples/contribution-graph/default.vue'
import DashboardGridEditing from '../../examples/dashboard-grid/editing.vue'
import DatePickerDefault from '../../examples/date-picker/default.vue'
import DatePickerSizes from '../../examples/date-picker/sizes.vue'
import DatePickerWithTime from '../../examples/date-picker/with-time.vue'
import DateRangePickerAbsolute from '../../examples/date-range-picker/absolute.vue'
import DocTableOfContentsDefault from '../../examples/doc-table-of-contents/default.vue'
import DonutChartDefault from '../../examples/donut-chart/default.vue'
import DropdownMenuSelected from '../../examples/dropdown-menu/selected.vue'
import FieldHorizontal from '../../examples/field/horizontal.vue'
import FileDropzoneDefault from '../../examples/file-dropzone/default.vue'
import FlowDiagramArchitecture from '../../examples/flow-diagram/architecture.vue'
import FooterDefault from '../../examples/footer/default.vue'
import HighlightButtonSizes from '../../examples/highlight-button/sizes.vue'
import HintDefault from '../../examples/hint/default.vue'
import HoverCardDefault from '../../examples/hover-card/default.vue'
import InputDefault from '../../examples/input/default.vue'
import LogViewerLevels from '../../examples/log-viewer/levels.vue'
import MarkdownEditorDefault from '../../examples/markdown-editor/default.vue'
import MultiSelectDefault from '../../examples/multi-select/default.vue'
import MultiSelectSearchable from '../../examples/multi-select/searchable.vue'
import MultiSelectWrappedChips from '../../examples/multi-select/wrapped-chips.vue'
import NavigationMenuDefault from '../../examples/navigation-menu/default.vue'
import NumberInputDefault from '../../examples/number-input/default.vue'
import NumberInputSizes from '../../examples/number-input/sizes.vue'
import OverflowCountDefault from '../../examples/overflow-count/default.vue'
import PasswordInputDefault from '../../examples/password-input/default.vue'
import PromptInputShortcutMenus from '../../examples/prompt-input/shortcut-menus.vue'
import RadioGroupDefault from '../../examples/radio-group/default.vue'
import RatingDefault from '../../examples/rating/default.vue'
import ReasoningDefault from '../../examples/reasoning/default.vue'
import ResizableDefault from '../../examples/resizable/default.vue'
import ResizableVertical from '../../examples/resizable/vertical.vue'
import SelectDefault from '../../examples/select/default.vue'
import SettingsGroupCollapsible from '../../examples/settings-group/collapsible.vue'
import SettingsGroupDefault from '../../examples/settings-group/default.vue'
import SourcesDefault from '../../examples/sources/default.vue'
import SplitButtonSizes from '../../examples/split-button/sizes.vue'
import SwitchDefault from '../../examples/switch/default.vue'
import TabsDefault from '../../examples/tabs/default.vue'
import ToggleGroupSizes from '../../examples/toggle-group/sizes.vue'
import TraceZoom from '../../examples/trace/zoom.vue'
import TreeDefault from '../../examples/tree/default.vue'
import TutorialPanelDefault from '../../examples/tutorial-panel/default.vue'
import VideoPlayerDefault from '../../examples/video-player/default.vue'
import ConversationHistory from '../components/ai/conversation-history/conversation-history.vue'
import Brand from '../components/content/brand/brand.vue'
import Tag from '../components/content/tag/tag.vue'
import Pagination from '../components/data/pagination'
import TableCellLink from '../components/data/table/table-cell-link/table-cell-link.vue'
import DocHeading from '../components/docs/doc-heading/doc-heading.vue'
import Checkbox from '../components/input/checkbox/checkbox.vue'
import Field from '../components/input/field/field.vue'
import FieldGroup from '../components/input/field/field-group/field-group.vue'
import FieldLabel from '../components/input/field/field-label/field-label.vue'
import ThemeSwitcher from '../components/input/theme-switcher/theme-switcher.vue'
import AppHeader from '../components/layout/app-header'
import Tabs from '../components/navigation/tabs'

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

const settle = async () => {
  await nextTick()
  await frame()
  await frame()
}

const hits = (el: Element, x: number, y: number) => {
  const found = document.elementFromPoint(x, y)
  return found !== null && el.contains(found)
}

function hitSpan(el: HTMLElement, axis: 'x' | 'y') {
  const box = el.getBoundingClientRect()
  const cx = box.left + box.width / 2
  const cy = box.top + box.height / 2
  const at = (d: number) => (axis === 'y' ? hits(el, cx, cy + d) : hits(el, cx + d, cy))
  let before = 0
  while (before < 40 && at(-(before + 1))) before += 1
  let after = 0
  while (after < 40 && at(after + 1)) after += 1
  return before + after + 1
}

const byTestId = (root: HTMLElement, id: string) =>
  Array.from(root.querySelectorAll<HTMLElement>(`[data-testid="${id}"]`))

async function mount(component: object) {
  const view = render({ render: () => h('div', { style: 'padding: 4rem' }, [h(component)]) })
  await settle()
  return view
}

afterEach(async () => {
  await commands.emulateTouch(false)
  await page.viewport(414, 896)
})

describe('tap targets on a coarse pointer (styled)', () => {
  it('keeps the drawn size on a fine pointer', async () => {
    const view = await mount(InputDefault)
    const field = view.container.querySelector<HTMLElement>('[data-slot="input"]')!
    expect(hitSpan(field, 'y')).toBe(Math.round(field.getBoundingClientRect().height))
  })

  it('a TableCellLink link answers across 24px on a fine pointer without growing', async () => {
    const view = await mount({
      render: () => h(TableCellLink, { label: 'Invoice shows the wrong address', to: '/tickets/1' })
    })
    const link = view.container.querySelector<HTMLElement>('[data-testid="table-cell-link__link"]')!
    expect(link.getBoundingClientRect().height).toBeLessThan(24)
    expect(hitSpan(link, 'y')).toBeGreaterThanOrEqual(24)
  })

  it('a DocHeading anchor answers across 24px on a fine pointer and 44px on touch without growing', async () => {
    const view = await mount({
      render: () =>
        ([1, 2, 3, 4] as const).map((level) =>
          h('div', { style: 'padding-block: 2rem' }, [
            h(DocHeading, { level, anchor: `level-${level}`, label: 'API' })
          ])
        )
    })
    const anchors = Array.from(view.container.querySelectorAll<HTMLElement>('[data-doc-anchor]'))
    const heights = () => anchors.map((link) => link.getBoundingClientRect().height)
    const drawn = heights()
    expect(drawn).toHaveLength(4)
    expect(Math.max(...drawn)).toBeLessThan(24)
    for (const link of anchors) expect(hitSpan(link, 'y')).toBeGreaterThanOrEqual(24)
    if (server.browser !== 'chromium') return
    await commands.emulateTouch(true)
    await settle()
    expect(heights()).toEqual(drawn)
    for (const link of anchors) {
      expect(hitSpan(link, 'y')).toBeGreaterThanOrEqual(44)
      expect(hitSpan(link, 'x')).toBeGreaterThanOrEqual(44)
    }
  })

  it('ThemeSwitcher segments answer across 24 x 24 on a fine pointer at every size without growing', async () => {
    for (const size of ['small', 'medium', 'large'] as const) {
      const view = await mount({ render: () => h(ThemeSwitcher, { size }) })
      const segments = Array.from(view.container.querySelectorAll<HTMLElement>('[role="radio"]'))
      expect(segments).toHaveLength(3)
      for (const segment of segments) {
        const box = segment.getBoundingClientRect()
        if (size !== 'large') expect(box.height).toBeLessThan(24)
        expect(hitSpan(segment, 'y')).toBeGreaterThanOrEqual(24)
        expect(hitSpan(segment, 'x')).toBeGreaterThanOrEqual(24)
        expect(hitSpan(segment, 'x')).toBeLessThanOrEqual(Math.ceil(box.width) + 1)
      }
      view.unmount()
    }
  })

  it('ToggleGroup options answer across 24px of height on a fine pointer at every size without growing', async () => {
    const view = await mount(ToggleGroupSizes)
    const options = byTestId(view.container as HTMLElement, 'toggle-group__option')
    expect(options.some((option) => option.getBoundingClientRect().height < 24)).toBe(true)
    for (const option of options) {
      const width = option.getBoundingClientRect().width
      expect(hitSpan(option, 'y')).toBeGreaterThanOrEqual(24)
      expect(hitSpan(option, 'x')).toBeLessThanOrEqual(Math.ceil(width) + 1)
    }
  })

  it.each([
    ['PasswordInput', PasswordInputDefault, 'password-input'],
    ['NumberInput', NumberInputDefault, 'number-input']
  ])('the %s input fills the height of its field', async (_name, component, id) => {
    const view = await mount(component)
    const input = byTestId(view.container as HTMLElement, id)[0]!
    const field = input.parentElement!
    expect(input.getBoundingClientRect().height).toBe(field.clientHeight)
  })

  it('NumberInput steppers sit side by side and answer across 24 x 24 at every size', async () => {
    const view = await mount(NumberInputSizes)
    const steppers = Array.from(
      view.container.querySelectorAll<HTMLElement>('button[tabindex="-1"]')
    )
    expect(steppers).toHaveLength(6)
    for (const stepper of steppers) {
      expect(hitSpan(stepper, 'x')).toBeGreaterThanOrEqual(24)
      expect(hitSpan(stepper, 'y')).toBeGreaterThanOrEqual(24)
      expect(stepper.getBoundingClientRect().top).toBe(
        stepper.parentElement!.getBoundingClientRect().top
      )
    }
  })

  it('the words beside a checkbox and a radio answer across 24px without growing', async () => {
    const field = await mount(FieldHorizontal)
    const radios = await mount(RadioGroupDefault)
    const labels = [
      ...byTestId(field.container as HTMLElement, 'field-label'),
      ...byTestId(radios.container as HTMLElement, 'radio-group-item')
    ]
    expect(labels.length).toBeGreaterThan(3)
    for (const label of labels) {
      expect(label.getBoundingClientRect().height).toBeLessThan(24)
      expect(hitSpan(label, 'y')).toBeGreaterThanOrEqual(24)
    }
  })

  it('a link in the label of a checkbox stays above the hit area of the label', async () => {
    const view = await mount({
      render: () =>
        h(Field, { orientation: 'horizontal' }, () => [
          h(Checkbox),
          h(FieldLabel, null, () => ['I accept the ', h('a', { href: '#terms' }, 'Terms')])
        ])
    })
    const link = view.container.querySelector<HTMLElement>('a')!
    expect(hitSpan(link, 'x')).toBeGreaterThanOrEqual(
      Math.floor(link.getBoundingClientRect().width) - 1
    )
  })

  it('a FlowDiagram title keeps 24px on screen when the diagram is scaled down', async () => {
    await page.viewport(1280, 900)
    const view = render(FlowDiagramArchitecture)
    await settle()
    const zoomOut = await view.findByRole('button', { name: 'Zoom out' })
    await fireEvent.click(zoomOut)
    await fireEvent.click(zoomOut)
    const titles = byTestId(view.container as HTMLElement, 'flow-diagram__select')
    await waitFor(() =>
      expect(titles.some((title) => title.getBoundingClientRect().height < 24)).toBe(true)
    )
    for (const title of titles) {
      title.scrollIntoView({ block: 'center' })
      expect(hitSpan(title, 'x')).toBeGreaterThanOrEqual(23)
      expect(hitSpan(title, 'y')).toBeGreaterThanOrEqual(23)
    }
  })

  it('a Citation chip answers across 24px on a fine pointer without growing', async () => {
    const view = await mount(CitationDefault)
    const chips = byTestId(view.container as HTMLElement, 'citation__chip')
    expect(chips.length).toBeGreaterThan(0)
    for (const chip of chips) {
      expect(chip.getBoundingClientRect().height).toBe(20)
      expect(hitSpan(chip, 'y')).toBeGreaterThanOrEqual(24)
    }
  })

  it('a MultiSelect chips field keeps its 32px height and 24px chips on a fine pointer', async () => {
    const view = await mount(MultiSelectSearchable)
    const root = view.container as HTMLElement
    expect(byTestId(root, 'multi-select-trigger')[0]!.getBoundingClientRect().height).toBe(32)
    expect(byTestId(root, 'multi-select-trigger__input')[0]!.getBoundingClientRect().height).toBe(
      24
    )
  })

  it('an inline Link in a HoverCard trigger stays in the line of its sentence', async () => {
    const view = await mount(HoverCardDefault)
    const link = view.container.querySelector<HTMLElement>('[data-testid="link"]')!
    const trigger = view.container.querySelector<HTMLElement>('[data-slot="hover-card-trigger"]')!
    const root = view.container.querySelector<HTMLElement>('[data-slot="hover-card"]')!
    expect(getComputedStyle(link).display).toBe('inline')
    expect(getComputedStyle(trigger).display).toBe('inline')
    expect(getComputedStyle(root).display).toBe('inline')
  })

  describe.skipIf(server.browser !== 'chromium')('with touch', () => {
    const touch = async () => {
      await commands.emulateTouch(true)
      await page.viewport(390, 844)
    }

    it.each([
      ['Input', InputDefault, 'input'],
      ['Select', SelectDefault, 'select-trigger'],
      ['MultiSelect', MultiSelectDefault, 'multi-select-trigger'],
      ['DatePicker', DatePickerDefault, 'date-picker__trigger']
    ])('%s answers a tap across 44px of height', async (_name, component, id) => {
      await touch()
      const view = await mount(component)
      const field = byTestId(view.container as HTMLElement, id)[0]!
      const target = field.tagName === 'INPUT' ? field.parentElement! : field
      expect(target.getBoundingClientRect().height).toBeLessThan(44)
      expect(hitSpan(target, 'y')).toBeGreaterThanOrEqual(44)
    })

    it('a MultiSelect chips field gives its input and every remove button 44 x 44 that no neighbour takes', async () => {
      await touch()
      const searchable = await mount(MultiSelectSearchable)
      const wrapped = await mount(MultiSelectWrappedChips)
      for (const view of [searchable, wrapped]) {
        const root = view.container as HTMLElement
        const control =
          byTestId(root, 'multi-select-trigger__input')[0] ??
          byTestId(root, 'multi-select-trigger__control')[0]!
        const removes = byTestId(root, 'multi-select-trigger__chip__remove')
        expect(removes.length).toBeGreaterThan(0)
        for (const target of [...removes, control]) {
          target.scrollIntoView({ block: 'center' })
          await settle()
          expect(hitSpan(target, 'x')).toBeGreaterThanOrEqual(44)
          expect(hitSpan(target, 'y')).toBeGreaterThanOrEqual(44)
        }
        const rows = [...new Set(removes.map((remove) => remove.getBoundingClientRect().top))]
        for (const [index, top] of rows.slice(1).entries())
          expect(top - rows[index]!).toBeGreaterThanOrEqual(44)
      }
    })

    it('a SearchTrigger beside a NavigationMenu answers a tap across 44 x 44 on a phone', async () => {
      await touch()
      const view = render(NavigationMenuDefault)
      await settle()
      const trigger = byTestId(view.container as HTMLElement, 'search-trigger')[0]!
      expect(trigger.getBoundingClientRect().width).toBe(32)
      expect(hitSpan(trigger, 'x')).toBeGreaterThanOrEqual(44)
      expect(hitSpan(trigger, 'y')).toBeGreaterThanOrEqual(44)
    })

    it('HighlightButton answers a tap across 44 x 44 at every size', async () => {
      await touch()
      const view = await mount(HighlightButtonSizes)
      const buttons = byTestId(view.container as HTMLElement, 'highlight-button')
      expect(buttons.length).toBeGreaterThanOrEqual(3)
      for (const button of buttons) {
        expect(hitSpan(button, 'y')).toBeGreaterThanOrEqual(44)
      }
      expect(buttons.some((button) => button.getBoundingClientRect().height < 40)).toBe(true)
    })

    it('NumberInput steppers answer across 44 x 44 side by side', async () => {
      await touch()
      const view = await mount(NumberInputDefault)
      const steppers = Array.from(
        view.container.querySelectorAll<HTMLElement>('button[tabindex="-1"]')
      )
      expect(steppers).toHaveLength(2)
      for (const stepper of steppers) {
        expect(hitSpan(stepper, 'x')).toBeGreaterThanOrEqual(44)
        expect(hitSpan(stepper, 'y')).toBeGreaterThanOrEqual(44)
      }
    })

    it('the options of a RadioGroup and the labels of a checkbox list answer across 44px that no neighbour takes', async () => {
      await touch()
      const radios = await mount(RadioGroupDefault)
      const list = await mount({
        render: () =>
          h(FieldGroup, null, () => [
            h(FieldGroup, null, () =>
              ['Email', 'Slack', 'Webhook'].map((label) =>
                h(Field, { orientation: 'horizontal' }, () => [
                  h(Checkbox),
                  h(FieldLabel, null, () => label)
                ])
              )
            )
          ])
      })
      const labels = [
        ...byTestId(radios.container as HTMLElement, 'radio-group-item'),
        ...byTestId(list.container as HTMLElement, 'field-label')
      ]
      for (const label of labels) expect(hitSpan(label, 'y')).toBeGreaterThanOrEqual(42)
    })

    it('a Hint above a field answers across 44 x 44', async () => {
      await touch()
      const view = await mount(HintDefault)
      const trigger = await waitFor(() => view.getByTestId('hint__trigger'))
      expect(hitSpan(trigger, 'x')).toBeGreaterThanOrEqual(43)
      expect(hitSpan(trigger, 'y')).toBeGreaterThanOrEqual(43)
    })

    it('a Hint and the buttons beside it in a chart card header all answer across 40px', async () => {
      await touch()
      const view = await mount(ChartCardWithControls)
      const header = await waitFor(() => view.getByTestId('chart-card-header'))
      const controls = [...header.querySelectorAll<HTMLElement>('button')]
      expect(controls.length).toBeGreaterThan(1)
      for (const control of controls) {
        expect(hitSpan(control, 'x')).toBeGreaterThanOrEqual(40)
        expect(hitSpan(control, 'y')).toBeGreaterThanOrEqual(40)
      }
    })

    it('the copy button of an error page answers across 44 x 44 above the time', async () => {
      await touch()
      const view = await mount(StateErrorPage)
      const copy = view.getByTestId('state-error-page__reference').querySelector('button')!
      copy.scrollIntoView({ block: 'center' })
      expect(hitSpan(copy, 'x')).toBeGreaterThanOrEqual(43)
      expect(hitSpan(copy, 'y')).toBeGreaterThanOrEqual(43)
    })

    it('New chat and Close of the chat drawer answer across 40px side by side', async () => {
      await touch()
      render(() => h(AiChatDrawer, { open: true }))
      const q = (selector: string) => document.body.querySelector<HTMLElement>(selector)
      const chat = await waitFor(() => {
        const found = q('button[aria-label="New chat"]')
        expect(found).not.toBeNull()
        return found!
      })
      const close = q('[data-testid$="__close"]')!
      await waitFor(() => {
        for (const control of [chat, close]) {
          expect(hitSpan(control, 'x')).toBeGreaterThanOrEqual(40)
          expect(hitSpan(control, 'y')).toBeGreaterThanOrEqual(43)
        }
      })
    })

    it('a selectable Chip answers a tap across 44px of height', async () => {
      await touch()
      const view = await mount(ChipSelectable)
      for (const chip of byTestId(view.container as HTMLElement, 'chip')) {
        expect(chip.getBoundingClientRect().height).toBeLessThan(44)
        expect(hitSpan(chip, 'y')).toBeGreaterThanOrEqual(44)
      }
    })

    it('Rating stars grow to 44 x 44 on a coarse pointer', async () => {
      await touch()
      const view = await mount(RatingDefault)
      for (const star of byTestId(view.container as HTMLElement, 'rating__star')) {
        const box = star.getBoundingClientRect()
        expect(Math.round(box.width)).toBeGreaterThanOrEqual(44)
        expect(Math.round(box.height)).toBeGreaterThanOrEqual(44)
      }
    })

    it('a Switch answers a tap across 44 x 44', async () => {
      await touch()
      const view = await mount(SwitchDefault)
      const control = byTestId(view.container as HTMLElement, 'switch')[0]!
      expect(control.getBoundingClientRect().height).toBeLessThan(44)
      expect(hitSpan(control, 'y')).toBeGreaterThanOrEqual(44)
      expect(hitSpan(control, 'x')).toBeGreaterThanOrEqual(44)
    })

    it('Pagination buttons answer across 44 x 44, and a phone leaves out the siblings to keep them', async () => {
      await touch()
      await page.viewport(520, 844)
      for (const [width, current, names] of [
        [342, 1, ['1', '2', '3', '20']],
        [342, 10, ['1', '10', '20']],
        [342, 20, ['1', '18', '19', '20']],
        [480, 10, ['1', '9', '10', '11', '20']]
      ] as const) {
        const view = render({
          render: () =>
            h('div', { style: `width: ${width}px; padding-block: 4rem` }, [
              h(Pagination, { total: 200, pageSize: 10, page: current })
            ])
        })
        await settle()
        const root = view.getByTestId('pagination')
        const shown = byTestId(view.container as HTMLElement, 'pagination-button').filter(
          (button) => button.getClientRects().length > 0
        )
        const controls = shown.filter((button) => button.dataset['type'] !== 'more')
        expect(
          controls
            .filter((button) => button.dataset['type'] === 'number')
            .map((button) => button.textContent?.trim())
        ).toEqual(names)
        expect(root.scrollWidth).toBeLessThanOrEqual(width)
        for (const button of controls) {
          expect(button.getBoundingClientRect().height).toBeLessThanOrEqual(28)
          expect(hitSpan(button, 'x')).toBeGreaterThanOrEqual(44)
          expect(hitSpan(button, 'y')).toBeGreaterThanOrEqual(44)
        }
        view.unmount()
      }
    })

    it('Pagination shares the width of a 288px box between five pages and both steps', async () => {
      await touch()
      const view = render({
        render: () =>
          h('div', { style: 'width: 288px' }, [h(Pagination, { total: 50, pageSize: 10, page: 3 })])
      })
      await settle()
      const root = view.getByTestId('pagination')
      expect(root.scrollWidth).toBeLessThanOrEqual(288)
      for (const button of byTestId(view.container as HTMLElement, 'pagination-button'))
        expect(button.getBoundingClientRect().width).toBeGreaterThanOrEqual(39)
    })

    it('OverflowCount +N answers a tap across 44px of height', async () => {
      await touch()
      const view = await mount(OverflowCountDefault)
      const trigger = byTestId(view.container as HTMLElement, 'overflow-count__trigger')[0]!
      expect(trigger.getBoundingClientRect().height).toBeLessThan(44)
      expect(hitSpan(trigger, 'y')).toBeGreaterThanOrEqual(44)
    })

    it('ColorSwatchPicker swatches answer a tap across 44 x 44', async () => {
      await touch()
      const view = await mount(ColorSwatchPickerDefault)
      const swatches = byTestId(view.container as HTMLElement, 'color-swatch-picker__swatch')
      expect(swatches.length).toBeGreaterThan(0)
      for (const swatch of swatches) {
        expect(hitSpan(swatch, 'x')).toBeGreaterThanOrEqual(44)
        expect(hitSpan(swatch, 'y')).toBeGreaterThanOrEqual(44)
      }
    })

    it('MarkdownEditor toolbar buttons keep their drawn size and answer across 44px of height', async () => {
      await touch()
      const view = await mount(MarkdownEditorDefault)
      const toolbar = byTestId(view.container as HTMLElement, 'markdown-editor__toolbar')[0]!
      const buttons = Array.from(toolbar.querySelectorAll<HTMLElement>('button'))
      expect(buttons.length).toBeGreaterThan(0)
      for (const button of buttons) {
        expect(button.getBoundingClientRect().height).toBeLessThan(44)
        expect(hitSpan(button, 'y')).toBeGreaterThanOrEqual(44)
      }
    })

    it('Tree folders open from a 44 x 44 chevron target', async () => {
      await touch()
      const view = await mount(TreeDefault)
      const toggles = byTestId(view.container as HTMLElement, 'tree__toggle')
      expect(toggles.length).toBeGreaterThan(0)
      for (const toggle of toggles) {
        expect(hitSpan(toggle, 'x')).toBeGreaterThanOrEqual(44)
        expect(hitSpan(toggle, 'y')).toBeGreaterThanOrEqual(44)
      }
    })

    it('ContributionGraph asks to tap a day on a touch screen, with 24px days', async () => {
      await touch()
      const view = await mount(ContributionGraphDefault)
      const root = view.container as HTMLElement
      const readout = byTestId(root, 'contribution-graph__readout')[0]!
      expect(readout.innerText.trim()).toBe('Tap a day to see its activity')
      const cell = byTestId(root, 'contribution-graph__cell')[0]!
      expect(cell.getBoundingClientRect().width).toBeGreaterThanOrEqual(24)
    })

    it('SettingsGroup hides its copy-link where the pointer cannot hover', async () => {
      await touch()
      const view = await mount(SettingsGroupDefault)
      const link = byTestId(view.container as HTMLElement, 'settings-group__copy-link')[0]!
      expect(globalThis.getComputedStyle(link).display).toBe('none')
    })

    it('ThemeSwitcher segments answer a tap across 44 x 44', async () => {
      await touch()
      const view = await mount(ThemeSwitcher)
      const segment = view.container.querySelector<HTMLElement>('[role="radio"]')!
      expect(segment.getBoundingClientRect().height).toBeLessThan(40)
      expect(hitSpan(segment, 'y')).toBeGreaterThanOrEqual(44)
    })

    it('FileDropzone leads with choosing files, not dropping them', async () => {
      await touch()
      const view = await mount(FileDropzoneDefault)
      await settle()
      expect(view.getByText('Choose files to upload')).toBeTruthy()
      expect(view.queryByText('Drop files to upload')).toBeNull()
    })

    it('ThemeSwitcher segments are wide enough to tap and never cover a neighbour', async () => {
      await touch()
      const view = await mount(ThemeSwitcher)
      const segments = Array.from(view.container.querySelectorAll<HTMLElement>('[role="radio"]'))
      expect(segments).toHaveLength(3)
      for (const segment of segments) {
        const width = segment.getBoundingClientRect().width
        expect(width).toBeGreaterThanOrEqual(40)
        expect(hitSpan(segment, 'x')).toBeLessThanOrEqual(Math.round(width) + 1)
      }
    })

    it.each([
      ['ToggleGroup', ToggleGroupSizes, '[data-testid="toggle-group__option"]'],
      ['ButtonGroup', ButtonGroupDefault, '[data-slot="button-group-item"]'],
      [
        'SplitButton',
        SplitButtonSizes,
        '[data-testid="split-button__primary"], [data-testid="split-button__more"]'
      ]
    ])(
      '%s controls side by side never take a tap meant for a neighbour',
      async (_name, component, selector) => {
        await touch()
        const view = await mount(component)
        const controls = Array.from(view.container.querySelectorAll<HTMLElement>(selector))
        expect(controls.length).toBeGreaterThanOrEqual(2)
        for (const control of controls) {
          const width = control.getBoundingClientRect().width
          expect(hitSpan(control, 'x')).toBeLessThanOrEqual(Math.ceil(width) + 1)
          expect(hitSpan(control, 'y')).toBeGreaterThanOrEqual(44)
        }
      }
    )

    it.each([
      ['Tabs', TabsDefault, '[role="tab"]'],
      ['Accordion', AccordionDefault, '[data-testid="accordion-trigger"]'],
      ['FooterLink', FooterDefault, '[data-testid="footer-link"]'],
      [
        'DocTableOfContents link',
        DocTableOfContentsDefault,
        '[data-testid="doc-table-of-contents"] a'
      ]
    ])('%s rows are 44px tall', async (_name, component, selector) => {
      await touch()
      const view = await mount(component)
      const row = view.container.querySelector<HTMLElement>(selector)!
      expect(row.getBoundingClientRect().height).toBeGreaterThanOrEqual(44)
    })

    it('a CodeBlock tab keeps its 32px face and answers across 44px', async () => {
      await touch()
      const view = await mount(CodeBlockUnevenTabs)
      const tab = view.container.querySelector<HTMLElement>('[role="tab"]')!
      expect(tab.getBoundingClientRect().height).toBe(32)
      expect(hitSpan(tab, 'y')).toBeGreaterThanOrEqual(44)
    })

    it('a tab with a short label is 44px wide', async () => {
      await touch()
      const view = await mount({
        render: () =>
          h(Tabs, { modelValue: 'all' }, () =>
            h(Tabs.List, { 'aria-label': 'Agents' }, () =>
              h(Tabs.Trigger, { value: 'all', label: 'All' })
            )
          )
      })
      const tab = view.container.querySelector<HTMLElement>('[role="tab"]')!
      expect(hitSpan(tab, 'x')).toBeGreaterThanOrEqual(44)
      expect(hitSpan(tab, 'y')).toBeGreaterThanOrEqual(44)
    })

    it('Select and DropdownMenu rows are 44px tall', async () => {
      await touch()
      const select = await mount(SelectDefault)
      await fireEvent.click(select.container.querySelector<HTMLElement>('[role="combobox"]')!)
      await settle()
      const option = document.body.querySelector<HTMLElement>('[role="option"]')!
      expect(option.getBoundingClientRect().height).toBeGreaterThanOrEqual(44)
      select.unmount()

      const menu = await mount(DropdownMenuSelected)
      await fireEvent.click(menu.container.querySelector<HTMLElement>('button')!)
      await settle()
      const item = document.body.querySelector<HTMLElement>('[role^="menuitem"]')!
      expect(item.getBoundingClientRect().height).toBeGreaterThanOrEqual(44)
    })

    it('ConsoleShowcaseSection keeps its medium view switcher in columns on a 390px phone, each view answering across 44px', async () => {
      await touch()
      const view = await mount(ConsoleShowcaseDefault)
      const group = view.container.querySelector<HTMLElement>('[role="radiogroup"]')!
      expect(group.dataset['size']).toBe('medium')
      expect(group).toHaveAttribute('data-columns')
      const option = group.querySelector<HTMLElement>('[role="radio"]')!
      expect(option.getBoundingClientRect().height).toBeGreaterThanOrEqual(28)
      expect(hitSpan(option, 'y')).toBeGreaterThanOrEqual(44)
    })

    it.each([
      ['SettingsGroup disclosure', SettingsGroupCollapsible, 'settings-group__trigger'],
      ['AppHeaderAccount', AppHeaderWithAccount, 'app-header-account'],
      ['Footer home link', FooterDefault, 'footer__home']
    ])('%s answers a tap across 44 x 44', async (_name, component, id) => {
      await touch()
      const view = await mount(component)
      const control = view.container.querySelector<HTMLElement>(`[data-testid="${id}"]`)!
      expect(hitSpan(control, 'y')).toBeGreaterThanOrEqual(44)
      expect(hitSpan(control, 'x')).toBeGreaterThanOrEqual(44)
    })

    it('the header brand link answers across 44 x 44 with the symbol alone', async () => {
      await touch()
      const view = await mount({
        render: () =>
          h(AppHeader, () =>
            h(AppHeader.Brand, { href: '/' }, () => h(Brand, { variant: 'reduced' }))
          )
      })
      const link = view.container.querySelector<HTMLElement>('[data-testid="app-header-brand"]')!
      expect(hitSpan(link, 'x')).toBeGreaterThanOrEqual(44)
      expect(hitSpan(link, 'y')).toBeGreaterThanOrEqual(44)
    })

    it('the CodeBlock file tab of a scaled-down function-code mockup answers across 44px and never takes the taps of its neighbour', async () => {
      await touch()
      const view = await mount(ConsoleMockupLibrary)
      const tab = await waitFor(() => {
        const found = Array.from(view.container.querySelectorAll<HTMLElement>('[role="tab"]')).find(
          (el) => el.textContent?.trim() === 'Code'
        )
        expect(found).toBeTruthy()
        return found!
      })
      tab.scrollIntoView({ block: 'center' })
      await settle()
      const r = tab.getBoundingClientRect()
      for (const x of [r.left + 2, r.left + r.width / 2, r.right - 2])
        expect(hits(tab, x, r.top + r.height / 2)).toBe(true)
      expect(tab.getBoundingClientRect().height).toBeLessThan(24)
      expect(hitSpan(tab, 'y')).toBeGreaterThanOrEqual(44)
    })

    it('the AppLayout split-panel separator takes a finger drag across 44px', async () => {
      await touch()
      const view = await mount(AppLayoutDefault)
      const separator = view.container.querySelector<HTMLElement>(
        '[data-testid="app-layout__split-separator"]'
      )!
      expect(getComputedStyle(separator).touchAction).toBe('none')
      expect(hitSpan(separator, 'y')).toBeGreaterThanOrEqual(44)
    })

    const expectTouchTarget = async (control: HTMLElement) => {
      control.scrollIntoView({ block: 'center' })
      await settle()
      expect(hitSpan(control, 'x'), control.dataset['testid']).toBeGreaterThanOrEqual(44)
      expect(hitSpan(control, 'y'), control.dataset['testid']).toBeGreaterThanOrEqual(44)
    }

    it.each([
      ['under the content', AppLayoutDefault, 390],
      ['beside the content', AppLayoutSplitPanelSide, 1280]
    ])(
      'the AppLayout split panel %s gives its separator and every header button 44 x 44',
      async (_name, component, width) => {
        await touch()
        await page.viewport(width, 844)
        const view = await mount(component)
        const controls = view.container.querySelectorAll<HTMLElement>(
          '[data-testid="app-layout__split-separator"], [data-testid="app-layout__split-position"], [data-testid="app-layout__split-close"]'
        )
        expect(controls.length).toBe(width === 390 ? 2 : 3)
        for (const control of controls) await expectTouchTarget(control)
      }
    )

    it.each([
      ['Resizable handle', ResizableDefault, 'resizable-handle', 4],
      ['vertical Resizable handle', ResizableVertical, 'resizable-handle', 4],
      ['BrowserFrame width handle', BrowserFrameDefault, 'browser-frame__width-handle', 24],
      ['BrowserFrame height handle', BrowserFrameDefault, 'browser-frame__height-handle', 24],
      ['BrowserFrame corner handle', BrowserFrameDefault, 'browser-frame__corner-handle', 24],
      ['ChartCard resize handle', ChartCardResizable, 'chart-card-resize-handle', 24],
      ['ArticleBodySection back link', ArticleBodyDefault, 'article-body-section__back', 40],
      ['VideoPlayer seek bar', VideoPlayerDefault, 'video-player__seek__control', 44],
      ['AudioPlayer seek bar', AudioPlayerDefault, 'audio-player__seek__control', 44]
    ])(
      'the %s answers across 44 x 44 and keeps its drawn size',
      async (_name, component, id, drawn) => {
        await touch()
        const view = await mount(component)
        const control = await waitFor(() => view.getAllByTestId(id)[0]!)
        const box = control.getBoundingClientRect()
        expect(Math.round(Math.min(box.width, box.height))).toBeLessThanOrEqual(drawn)
        await expectTouchTarget(control)
      }
    )

    it('the AudioPlayer transcript and the seek bar above it both answer across 44px', async () => {
      await touch()
      const view = await mount(AudioPlayerDefault)
      await expectTouchTarget(view.container.querySelector<HTMLElement>('summary')!)
      await expectTouchTarget(view.getByTestId('audio-player__seek__control'))
    })

    it('LogViewer level toggles answer across 44px, clear of the search field under them', async () => {
      await touch()
      const view = await mount(LogViewerLevels)
      const levels = view.getAllByTestId('log-viewer-header__level')
      expect(levels.length).toBeGreaterThan(1)
      for (const level of levels) {
        expect(level.getBoundingClientRect().height).toBe(28)
        await expectTouchTarget(level)
      }
    })

    it.each([
      ['DatePicker, small, on a phone', DatePickerSizes, 'date-picker', 0, 360, 32],
      ['DatePicker, medium, on a phone', DatePickerSizes, 'date-picker', 1, 360, 36],
      ['DatePicker, large, on a phone', DatePickerSizes, 'date-picker', 2, 360, 40],
      ['DatePicker, small, on a tablet', DatePickerSizes, 'date-picker', 0, 820, 32],
      ['DatePicker, large, on a tablet', DatePickerSizes, 'date-picker', 2, 820, 40],
      ['DateRangePicker on a phone', DateRangePickerAbsolute, 'date-range-picker', 0, 360, 36],
      ['DateRangePicker on a tablet', DateRangePickerAbsolute, 'date-range-picker', 0, 820, 36]
    ])(
      'every day of the %s answers across 44 x 44 without a taller cell',
      async (_name, component, id, index, width, height) => {
        await touch()
        await page.viewport(width, 844)
        const view = await mount(component)
        await fireEvent.click(view.getAllByTestId(`${id}__trigger`)[index]!)
        const days = await waitFor(() => {
          const found = byTestId(document.body, `${id}__day`)
          expect(found.length).toBeGreaterThanOrEqual(28)
          return found
        })
        const panel = byTestId(document.body, `${id}__popover`)[0]!
        await Promise.all(panel.getAnimations({ subtree: true }).map((motion) => motion.finished))
        for (const day of days) {
          expect(day.getBoundingClientRect().height).toBe(height)
          await expectTouchTarget(day)
        }
        expect(panel.scrollWidth).toBeLessThanOrEqual(panel.clientWidth)
      }
    )

    it.each([
      ['DatePicker', DatePickerWithTime, 'date-picker'],
      ['DateRangePicker', DateRangePickerAbsolute, 'date-range-picker']
    ])('%s stacks Apply and Cancel 44px apart on a phone', async (_name, component, id) => {
      await touch()
      const view = await mount(component)
      await fireEvent.click(view.getAllByTestId(`${id}__trigger`)[0]!)
      const apply = await waitFor(() => view.getByTestId(`${id}__apply`))
      await expectTouchTarget(apply)
      await expectTouchTarget(view.getByTestId(`${id}__cancel`))
    })

    it('TutorialPanel hotspots answer across 44 x 44, clear of the control they mark', async () => {
      await touch()
      const view = await mount(TutorialPanelDefault)
      await fireEvent.click(view.getAllByTestId('tutorial-panel__start')[0]!)
      await fireEvent.click(await view.findByTestId('tutorial-panel-hotspot__close'))
      await waitFor(() => expect(view.queryByTestId('tutorial-panel-hotspot__close')).toBeNull())
      const markers = view.getAllByTestId('tutorial-panel-hotspot__marker')
      expect(markers.length).toBeGreaterThan(1)
      for (const marker of markers) {
        expect(marker.getBoundingClientRect().width).toBe(24)
        await expectTouchTarget(marker)
        const marked = marker.closest('[data-slot="tutorial-panel-hotspot"]')!
        const control = marked.querySelector<HTMLElement>(
          'button:not([data-testid="tutorial-panel-hotspot__marker"])'
        )
        if (!control) continue
        const box = control.getBoundingClientRect()
        const middle = box.top + box.height / 2
        expect(hits(control, box.left + 1, middle)).toBe(true)
        expect(hits(control, box.right - 1, middle)).toBe(true)
      }
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(390)
    })

    const HistoryList = {
      render: () =>
        h(ConversationHistory, {
          items: [
            { id: 'c1', title: 'Purge the cache after a deploy', updatedAt: '2026-11-11T14:20:00' },
            {
              id: 'c2',
              title: 'Why is my function returning 502?',
              updatedAt: '2026-11-11T09:05:00'
            }
          ]
        })
    }

    it.each([
      ['Reasoning', ReasoningDefault, '[data-testid="reasoning__trigger"]'],
      ['ConversationHistory', HistoryList, '[data-slot="conversation-history-item"]']
    ])('%s trigger rows are 44px tall', async (_name, component, selector) => {
      await touch()
      const view = await mount(component)
      const row = view.container.querySelector<HTMLElement>(selector)!
      expect(row.getBoundingClientRect().height).toBeGreaterThanOrEqual(44)
    })

    it.each([
      ['Chart', ChartTooltipTotal, 'chart-legend__item'],
      ['DonutChart', DonutChartDefault, 'donut-chart__legend-item']
    ])('%s legend items are 44px tall', async (_name, component, id) => {
      await touch()
      const view = await mount(component)
      const items = await vi.waitFor(() => {
        const found = byTestId(view.container as HTMLElement, id)
        if (found.length < 2) throw new Error('no legend yet')
        return found
      })
      for (const item of items)
        expect(item.getBoundingClientRect().height).toBeGreaterThanOrEqual(44)
    })

    it('the ChartCard move handle answers a tap across 44 x 44', async () => {
      await touch()
      const view = await mount(DashboardGridEditing)
      const handle = await vi.waitFor(() => {
        const found = byTestId(view.container as HTMLElement, 'chart-card-drag-handle')[0]
        if (!found) throw new Error('no handle yet')
        return found
      })
      handle.scrollIntoView({ block: 'center' })
      await settle()
      expect(hitSpan(handle, 'x')).toBeGreaterThanOrEqual(44)
      expect(hitSpan(handle, 'y')).toBeGreaterThanOrEqual(44)
    })

    it('the Trace zoom handles answer a tap across 44px of height', async () => {
      await touch()
      const view = await mount(TraceZoom)
      const thumbs = await vi.waitFor(() => {
        const found = byTestId(view.container as HTMLElement, 'trace__thumb')
        if (found.length < 2) throw new Error('no thumbs yet')
        return found
      })
      thumbs[0]!.scrollIntoView({ block: 'center' })
      await settle()
      const top = thumbs.at(-1)!
      expect(top.getBoundingClientRect().height).toBeLessThan(44)
      expect(hitSpan(top, 'y')).toBeGreaterThanOrEqual(44)
    })

    it('the Sources toggle answers a tap across 44px', async () => {
      await touch()
      const view = await mount(SourcesDefault)
      const pill = view.container.querySelector<HTMLElement>('[data-testid="sources__trigger"]')!
      expect(hitSpan(pill, 'y')).toBeGreaterThanOrEqual(44)
    })

    it('Citation markers answer a tap across 44px', async () => {
      await touch()
      const view = await mount(CitationDefault)
      const marker = view.container.querySelector<HTMLElement>('[data-testid="citation__chip"]')!
      expect(marker.getBoundingClientRect().height).toBeLessThan(44)
      expect(hitSpan(marker, 'y')).toBeGreaterThanOrEqual(44)
    })

    it.each([
      ['CompetitorComparisonSection', CompetitorComparisonDefault, 'About Unified platform'],
      ['CliTerminalSection', CliTerminalDefault, 'Copy the deploy session'],
      ['ArticleHighlightSection', ArticleHighlightAutoplay, 'Pause rotation'],
      ['ClientQuotesSection', ClientQuotesDefault, 'Pause rotation'],
      ['ClosingCallToActionSection', ClosingAudiences, 'Pause animation']
    ])('%s small icon control answers a 40px tap', async (_name, component, label) => {
      await touch()
      const view = await mount(component)
      const control = await vi.waitFor(
        () => {
          const found = view.container.querySelector<HTMLElement>(`button[aria-label="${label}"]`)
          if (!found) throw new Error(`no ${label} control yet`)
          return found
        },
        { timeout: 3000 }
      )
      control.scrollIntoView({ block: 'center' })
      await settle()
      expect(control.getBoundingClientRect().height).toBeLessThan(40)
      expect(hitSpan(control, 'x')).toBeGreaterThanOrEqual(40)
      expect(hitSpan(control, 'y')).toBeGreaterThanOrEqual(40)
    })

    it('PromptInput shortcut menu rows are 44px tall', async () => {
      await touch()
      const view = await mount(PromptInputShortcutMenus)
      const textarea = view.container.querySelector<HTMLTextAreaElement>('textarea')!
      textarea.focus()
      await fireEvent.update(textarea, '/')
      textarea.setSelectionRange(1, 1)
      await fireEvent.click(textarea)
      await settle()
      const option = document.body.querySelector<HTMLElement>('[role="option"]')!
      expect(option.getBoundingClientRect().height).toBeGreaterThanOrEqual(44)
    })

    it('a Tag that is a link answers across 44px and leaves the name above it alone', async () => {
      await touch()
      const view = await mount({
        render: () =>
          h('div', { style: 'padding: 60px; width: 300px' }, [
            h(TableCellLink, { label: 'web-app-assets', to: '/storage/web-app-assets' }),
            h(Tag, {
              label: '20260722112530',
              href: '/storage?version=1',
              style: 'margin-top: 8px'
            })
          ])
      })
      const tag = view.getByTestId('tag')
      const name = view.getByTestId('table-cell-link__link')
      const box = tag.getBoundingClientRect()
      const at = (y: number) => document.elementFromPoint(box.left + box.width / 2, y)
      expect(box.height).toBeLessThan(40)
      expect(tag.contains(at(box.top + 1))).toBe(true)
      expect(tag.contains(at(box.top + 42))).toBe(true)
      expect(name.contains(at(box.top - 6))).toBe(true)
    })
  })
})
