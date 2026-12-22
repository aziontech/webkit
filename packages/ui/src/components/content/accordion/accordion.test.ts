import { fireEvent, render, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { commands, userEvent } from 'vitest/browser'
import { defineComponent, nextTick, ref } from 'vue'

import Default from '../../../../examples/accordion/default.vue'
import Disabled from '../../../../examples/accordion/disabled.vue'
import LeadingChevron from '../../../../examples/accordion/leading-chevron.vue'
import Multiple from '../../../../examples/accordion/multiple.vue'
import Sizes from '../../../../examples/accordion/sizes.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { describeAccordionPattern } from '../../../test/patterns'
import Accordion, {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  useAccordionContext,
  useAccordionItemContext
} from './index'

/**
 * Realistic FAQ tree mirroring the Default example: three items with real
 * headings and body copy. The optional disabled middle item exercises the
 * roving-focus skip and the suppression paths.
 */
const host = (props: Record<string, unknown> = {}, { disablePricing = false } = {}) =>
  defineComponent({
    components: { Accordion, AccordionItem, AccordionTrigger, AccordionContent },
    setup() {
      return { props, disablePricing }
    },
    template: `
      <Accordion v-bind="props">
        <AccordionItem value="overview">
          <AccordionTrigger>What is Azion?</AccordionTrigger>
          <AccordionContent>Azion runs your code at the edge, close to users.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="pricing" :disabled="disablePricing">
          <AccordionTrigger>How does pricing work?</AccordionTrigger>
          <AccordionContent>Pay only for what you use, with no upfront cost.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="support">
          <AccordionTrigger>Enterprise support</AccordionTrigger>
          <AccordionContent>Available on Business and Enterprise plans.</AccordionContent>
        </AccordionItem>
      </Accordion>
    `
  })

const trigger = (view: ReturnType<typeof render>, name: string) =>
  view.getByRole('button', { name: new RegExp(name) })

const regions = () =>
  Array.from(document.querySelectorAll('[role="region"]:not([hidden])')) as HTMLElement[]

const closedRegions = () =>
  Array.from(document.querySelectorAll('[role="region"][hidden="until-found"]')) as HTMLElement[]

describe('Accordion', () => {
  describe('compound / provide-inject', () => {
    // ---- Compound API ----------------------------------------------------------
    it('attaches Item, Trigger and Content to the compound root for dot-notation', () => {
      expect(Accordion.Item).toBe(AccordionItem)
      expect(Accordion.Trigger).toBe(AccordionTrigger)
      expect(Accordion.Content).toBe(AccordionContent)
    })

    // ---- Root anatomy + variant props → data-* ---------------------------------
    it('renders the root with default testid, orientation and variant defaults', () => {
      const view = render(host())

      const root = view.getByTestId('accordion')
      expect(root.getAttribute('data-orientation')).toBe('vertical')
      expect(root.getAttribute('data-type')).toBe('single')
      expect(root.getAttribute('data-size')).toBe('medium')
      expect(root.getAttribute('data-icon-position')).toBe('trailing')
    })

    it('mirrors type / size / iconPosition onto root and context-driven sub-components', () => {
      const view = render(
        host({
          type: 'multiple',
          size: 'large',
          iconPosition: 'leading',
          defaultValue: ['overview']
        })
      )

      const root = view.getByTestId('accordion')
      expect(root.getAttribute('data-type')).toBe('multiple')
      expect(root.getAttribute('data-size')).toBe('large')
      expect(root.getAttribute('data-icon-position')).toBe('leading')

      // Trigger and open content read size/arrow from the injected context.
      const overviewTrigger = trigger(view, 'What is Azion')
      expect(overviewTrigger.getAttribute('data-size')).toBe('large')
      expect(overviewTrigger.getAttribute('data-icon-position')).toBe('leading')
      expect(regions()[0].getAttribute('data-size')).toBe('large')
    })

    it('marks its root with data-slot so an app can style it', () => {
      const { getByTestId } = render(host())
      expect(getByTestId('accordion').getAttribute('data-slot')).toBe('accordion')
    })

    it('exports its context composables, so an app can write its own context-aware part', async () => {
      const Probe = defineComponent({
        setup() {
          const accordion = useAccordionContext()
          const item = useAccordionItemContext()
          return { accordion, item }
        },
        template: `<span data-testid="probe">{{ item.value }}:{{ item.open ? 'open' : 'closed' }}</span>`
      })
      const Custom = defineComponent({
        components: { Accordion, AccordionItem, AccordionTrigger, Probe },
        template: `
        <Accordion default-value="one">
          <AccordionItem value="one">
            <AccordionTrigger>Question</AccordionTrigger>
            <Probe />
          </AccordionItem>
        </Accordion>
      `
      })
      const { getByTestId } = render(Custom)
      expect(getByTestId('probe').textContent).toBe('one:open')
      expect(() =>
        render(defineComponent({ components: { Probe }, template: '<Probe />' }))
      ).toThrow('useAccordionContext must be used within Accordion.')
    })

    it('a consumer data-testid overrides root, item, trigger and content fallbacks', () => {
      const Custom = defineComponent({
        components: { Accordion, AccordionItem, AccordionTrigger, AccordionContent },
        template: `
        <Accordion data-testid="faq" default-value="one">
          <AccordionItem value="one" data-testid="faq-item">
            <AccordionTrigger data-testid="faq-trigger">Question</AccordionTrigger>
            <AccordionContent data-testid="faq-content">Answer</AccordionContent>
          </AccordionItem>
        </Accordion>
      `
      })
      const { getByTestId } = render(Custom)

      expect(getByTestId('faq')).toBeTruthy()
      expect(getByTestId('faq-item')).toBeTruthy()
      expect(getByTestId('faq-trigger')).toBeTruthy()
      expect(getByTestId('faq-content')).toBeTruthy()
    })

    // ---- Closed / initial state --------------------------------------------------
    it('starts fully closed, every region hidden until found and aria-expanded=false everywhere', () => {
      const view = render(host())

      expect(regions()).toHaveLength(0)
      expect(closedRegions()).toHaveLength(3)
      closedRegions().forEach((region) => {
        expect(region.getAttribute('data-state')).toBe('closed')
        expect(region.getAttribute('aria-labelledby')).toBeTruthy()
      })
      for (const name of ['What is Azion', 'How does pricing work', 'Enterprise support']) {
        expect(trigger(view, name).getAttribute('aria-expanded')).toBe('false')
      }
      view.getAllByTestId('accordion-item').forEach((item) => {
        expect(item.getAttribute('data-state')).toBe('closed')
      })
    })

    it('keeps closed content in the page so find in page reaches it, and opens the item on beforematch', async () => {
      const updates: unknown[] = []
      const view = render(host({ 'onUpdate:modelValue': (v: unknown) => updates.push(v) }))
      const pricing = closedRegions().find((region) =>
        region.textContent?.includes('Pay only for what you use')
      )
      expect(pricing).toBeTruthy()

      pricing!.dispatchEvent(new Event('beforematch'))

      await waitFor(() => expect(pricing!.hasAttribute('hidden')).toBe(false))
      expect(updates).toEqual(['pricing'])
      expect(trigger(view, 'How does pricing work').getAttribute('aria-expanded')).toBe('true')
    })

    it('marks a region opened by beforematch data-revealed and clears it when the item closes', async () => {
      const view = render(host())
      const pricing = closedRegions().find((region) =>
        region.textContent?.includes('Pay only for what you use')
      )
      expect(pricing?.hasAttribute('data-revealed')).toBe(false)

      pricing!.dispatchEvent(new Event('beforematch'))

      await waitFor(() => expect(pricing!.hasAttribute('data-revealed')).toBe(true))
      expect(pricing!.hasAttribute('hidden')).toBe(false)

      await fireEvent.click(trigger(view, 'How does pricing work'))

      await waitFor(() => expect(pricing!.hasAttribute('data-revealed')).toBe(false))
    })

    it('keeps a disabled item out of find in page and closed on beforematch', async () => {
      const onUpdate = vi.fn()
      render(host({ 'onUpdate:modelValue': onUpdate }, { disablePricing: true }))
      const pricing = Array.from(document.querySelectorAll('[role="region"]')).find((region) =>
        region.textContent?.includes('Pay only for what you use')
      )
      expect(pricing?.getAttribute('hidden')).toBe('')

      pricing!.dispatchEvent(new Event('beforematch'))
      await Promise.resolve()

      expect(onUpdate).not.toHaveBeenCalled()
      expect(pricing!.hasAttribute('hidden')).toBe(true)
    })

    it('defaultValue opens that item uncontrolled, wiring trigger↔region ids', () => {
      const view = render(host({ defaultValue: 'pricing' }))

      const pricingTrigger = trigger(view, 'How does pricing work')
      expect(pricingTrigger.getAttribute('aria-expanded')).toBe('true')
      expect(pricingTrigger.getAttribute('data-state')).toBe('open')

      const region = regions()[0]
      expect(region).toBeTruthy()
      expect(region.textContent).toContain('Pay only for what you use')
      // aria contract: trigger controls the region; the region is labelled by the trigger.
      expect(pricingTrigger.getAttribute('aria-controls')).toBe(region.id)
      expect(region.getAttribute('aria-labelledby')).toBe(pricingTrigger.id)
    })

    // ---- Toggle behavior: single mode --------------------------------------------
    it('click opens an item and emits update:modelValue with the item value', async () => {
      const updates: unknown[] = []
      const view = render(
        host({
          'onUpdate:modelValue': (v: unknown) => updates.push(v)
        })
      )

      await fireEvent.click(trigger(view, 'What is Azion'))
      await waitFor(() => expect(regions()).toHaveLength(1))

      expect(updates).toEqual(['overview'])
      expect(regions()[0].textContent).toContain('Azion runs your code at the edge')
    })

    it('single mode: opening a second item closes the first (value replaces)', async () => {
      const updates: unknown[] = []
      const view = render(
        host({ defaultValue: 'overview', 'onUpdate:modelValue': (v: unknown) => updates.push(v) })
      )

      await fireEvent.click(trigger(view, 'Enterprise support'))

      await waitFor(() => {
        expect(trigger(view, 'Enterprise support').getAttribute('aria-expanded')).toBe('true')
        expect(trigger(view, 'What is Azion').getAttribute('aria-expanded')).toBe('false')
      })
      expect(updates).toEqual(['support'])
    })

    describe('height reveal with motion allowed', () => {
      afterEach(async () => {
        await commands.emulateMedia({ reducedMotion: null })
      })

      it('hides a closing panel whose content has no height', async () => {
        await commands.emulateMedia({ reducedMotion: 'no-preference' })
        const view = render(
          defineComponent({
            components: { Accordion, AccordionItem, AccordionTrigger, AccordionContent },
            template: `
          <Accordion default-value="empty">
            <AccordionItem value="empty">
              <AccordionTrigger>Empty section</AccordionTrigger>
              <AccordionContent />
            </AccordionItem>
          </Accordion>
        `
          }),
          { global: { stubs: { transition: false } } }
        )
        expect(regions()).toHaveLength(1)
        await fireEvent.click(trigger(view, 'Empty section'))
        await waitFor(() => expect(regions()).toHaveLength(0), { timeout: 600 })
      })

      it('animates the panel without an inline transition a consumer class could not override', async () => {
        await commands.emulateMedia({ reducedMotion: 'no-preference' })
        const view = render(host(), { global: { stubs: { transition: false } } })
        await fireEvent.click(trigger(view, 'What is Azion'))
        const region = regions()[0]
        expect(region).toBeTruthy()
        expect(region.style.transition).toBe('')
        await waitFor(() => expect(region.style.opacity).toBe(''))
        expect(region.style.height).toBe('')
        await fireEvent.click(trigger(view, 'What is Azion'))
        await waitFor(() => expect(regions()).toHaveLength(0))
      })
    })

    it('collapsible (default): clicking the open item collapses to none, emitting null', async () => {
      const updates: unknown[] = []
      const view = render(
        host({ defaultValue: 'overview', 'onUpdate:modelValue': (v: unknown) => updates.push(v) })
      )

      await fireEvent.click(trigger(view, 'What is Azion'))

      await waitFor(() => expect(regions()).toHaveLength(0))
      expect(updates).toEqual([null])
      expect(trigger(view, 'What is Azion').getAttribute('aria-expanded')).toBe('false')
    })

    it('collapsible=false: clicking the open item keeps it open and emits nothing', async () => {
      const updates: unknown[] = []
      const view = render(
        host({
          defaultValue: 'overview',
          collapsible: false,
          'onUpdate:modelValue': (v: unknown) => updates.push(v)
        })
      )

      await fireEvent.click(trigger(view, 'What is Azion'))
      await Promise.resolve()

      expect(updates).toEqual([])
      expect(trigger(view, 'What is Azion').getAttribute('aria-expanded')).toBe('true')
      expect(regions()).toHaveLength(1)
    })

    // ---- Toggle behavior: multiple mode --------------------------------------------
    it('multiple mode: items open independently and payloads are exact arrays', async () => {
      const updates: unknown[] = []
      const view = render(
        host({ type: 'multiple', 'onUpdate:modelValue': (v: unknown) => updates.push(v) })
      )

      await fireEvent.click(trigger(view, 'What is Azion'))
      await fireEvent.click(trigger(view, 'Enterprise support'))
      await waitFor(() => expect(regions()).toHaveLength(2))
      expect(updates).toEqual([['overview'], ['overview', 'support']])

      // Unchecking one leaves the other open.
      await fireEvent.click(trigger(view, 'What is Azion'))
      await waitFor(() => expect(regions()).toHaveLength(1))
      expect(updates[2]).toEqual(['support'])
      expect(trigger(view, 'Enterprise support').getAttribute('aria-expanded')).toBe('true')
    })

    // ---- Controlled / v-model -------------------------------------------------------
    it('controlled: the modelValue prop drives which region renders; clicks emit but do not mutate', async () => {
      const updates: unknown[] = []
      const Controlled = host({
        modelValue: 'pricing',
        'onUpdate:modelValue': (v: unknown) => updates.push(v)
      })
      const view = render(Controlled)

      expect(regions()[0].textContent).toContain('Pay only for what you use')

      await fireEvent.click(trigger(view, 'Enterprise support'))
      await Promise.resolve()

      // Emitted the intent, but the parent did not update the prop: view unchanged.
      expect(updates).toEqual(['support'])
      expect(trigger(view, 'Enterprise support').getAttribute('aria-expanded')).toBe('false')
      expect(regions()[0].textContent).toContain('Pay only for what you use')
    })

    it('returns focus to the trigger when a panel holding focus closes', async () => {
      const value = ref<string | null>('overview')
      const view = render({
        components: { Accordion, AccordionItem, AccordionTrigger, AccordionContent },
        setup: () => ({ value }),
        template: `
          <Accordion v-model="value">
            <AccordionItem value="overview">
              <AccordionTrigger>What is Azion?</AccordionTrigger>
              <AccordionContent><button type="button">Read more</button></AccordionContent>
            </AccordionItem>
          </Accordion>
        `
      })
      view.getByRole('button', { name: 'Read more' }).focus()
      value.value = null
      await nextTick()
      await waitFor(() => expect(regions()).toHaveLength(0))
      expect(document.activeElement).toBe(trigger(view, 'What is Azion'))
    })

    it('v-model round-trips: the view follows the model the accordion writes', async () => {
      const model = ref<string | null>(null)
      const Wrapper = defineComponent({
        components: { Accordion, AccordionItem, AccordionTrigger, AccordionContent },
        setup() {
          return { model }
        },
        template: `
        <Accordion v-model="model">
          <AccordionItem value="overview">
            <AccordionTrigger>What is Azion?</AccordionTrigger>
            <AccordionContent>Azion runs your code at the edge, close to users.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="support">
            <AccordionTrigger>Enterprise support</AccordionTrigger>
            <AccordionContent>Available on Business and Enterprise plans.</AccordionContent>
          </AccordionItem>
        </Accordion>
      `
      })
      const view = render(Wrapper)

      await fireEvent.click(trigger(view, 'Enterprise support'))
      await waitFor(() => expect(regions()).toHaveLength(1))
      expect(model.value).toBe('support')

      model.value = 'overview'
      await waitFor(() =>
        expect(trigger(view, 'What is Azion').getAttribute('aria-expanded')).toBe('true')
      )
      expect(trigger(view, 'Enterprise support').getAttribute('aria-expanded')).toBe('false')
    })

    // ---- Disabled suppression ----------------------------------------------------------
    it('a disabled item ignores clicks, emits nothing, and reflects disabled on aria + data', async () => {
      const onUpdate = vi.fn()
      const view = render(host({ 'onUpdate:modelValue': onUpdate }, { disablePricing: true }))

      const pricingTrigger = trigger(view, 'How does pricing work')
      expect(pricingTrigger.hasAttribute('disabled')).toBe(true)
      expect(pricingTrigger.getAttribute('aria-disabled')).toBe('true')
      expect(pricingTrigger.getAttribute('data-disabled')).toBe('true')

      await fireEvent.click(pricingTrigger)
      await Promise.resolve()

      expect(onUpdate).not.toHaveBeenCalled()
      expect(pricingTrigger.getAttribute('aria-expanded')).toBe('false')
      expect(regions()).toHaveLength(0)
    })

    // ---- Keyboard: toggle + roving focus -------------------------------------------
    it('Enter and Space on a trigger toggle its item', async () => {
      const view = render(host())
      const overviewTrigger = trigger(view, 'What is Azion')

      overviewTrigger.focus()
      await userEvent.keyboard('{Enter}')
      await waitFor(() => expect(overviewTrigger.getAttribute('aria-expanded')).toBe('true'))

      await userEvent.keyboard(' ')
      await waitFor(() => expect(overviewTrigger.getAttribute('aria-expanded')).toBe('false'))
    })

    it('a held key toggles once per native click, and a consumer click listener hears the keyboard', async () => {
      const onClick = vi.fn()
      const Listening = defineComponent({
        components: { Accordion, AccordionItem, AccordionTrigger, AccordionContent },
        setup: () => ({ onClick }),
        template: `
          <Accordion>
            <AccordionItem value="alpha">
              <AccordionTrigger @click="onClick">Alpha</AccordionTrigger>
              <AccordionContent>Alpha body.</AccordionContent>
            </AccordionItem>
          </Accordion>`
      })
      const view = render(Listening)
      const alpha = trigger(view, 'Alpha')

      alpha.focus()
      await userEvent.keyboard('{ >3}')
      expect(alpha.getAttribute('aria-expanded')).toBe('false')
      await userEvent.keyboard('{/ }')
      await waitFor(() => expect(alpha.getAttribute('aria-expanded')).toBe('true'))
      expect(onClick).toHaveBeenCalledTimes(1)
    })

    it('follows an item value that changes after mount, for clicks and arrow keys', async () => {
      const onUpdate = vi.fn()
      const Reused = defineComponent({
        components: { Accordion, AccordionItem, AccordionTrigger, AccordionContent },
        setup: () => ({ ids: ref(['alpha', 'beta', 'gamma']), onUpdate }),
        template: `
          <button @click="ids = ['delta', 'epsilon', 'zeta']">Replace</button>
          <Accordion @update:model-value="onUpdate">
            <AccordionItem v-for="(id, i) in ids" :key="i" :value="id">
              <AccordionTrigger>{{ id }}</AccordionTrigger>
              <AccordionContent>Body of {{ id }}.</AccordionContent>
            </AccordionItem>
          </Accordion>`
      })
      const view = render(Reused)
      await fireEvent.click(view.getByRole('button', { name: 'Replace' }))

      const epsilon = trigger(view, 'epsilon')
      await fireEvent.click(epsilon)
      expect(onUpdate).toHaveBeenLastCalledWith('epsilon')
      await waitFor(() => expect(epsilon.getAttribute('aria-expanded')).toBe('true'))

      epsilon.focus()
      await fireEvent.keyDown(epsilon, { key: 'ArrowDown' })
      expect(document.activeElement).toBe(trigger(view, 'zeta'))
    })

    it('keeps the region named and controlled when a value holds spaces', () => {
      const Spaced = defineComponent({
        components: { Accordion, AccordionItem, AccordionTrigger, AccordionContent },
        template: `
          <Accordion default-value="Getting started">
            <AccordionItem value="Getting started">
              <AccordionTrigger>First steps</AccordionTrigger>
              <AccordionContent>Create an application.</AccordionContent>
            </AccordionItem>
          </Accordion>`
      })
      const view = render(Spaced)
      const region = view.getByRole('region', { name: 'First steps' })
      expect(trigger(view, 'First steps').getAttribute('aria-controls')).toBe(region.id)
      expect(region.id).not.toMatch(/\s/)
    })

    it('ArrowDown / ArrowUp move focus between enabled triggers, skipping disabled and wrapping', async () => {
      const view = render(host({}, { disablePricing: true }))
      const first = trigger(view, 'What is Azion')
      const last = trigger(view, 'Enterprise support')

      first.focus()
      await fireEvent.keyDown(first, { key: 'ArrowDown' })
      // Skips the disabled pricing item.
      expect(document.activeElement).toBe(last)

      await fireEvent.keyDown(last, { key: 'ArrowDown' })
      // Wraps back to the first enabled trigger.
      expect(document.activeElement).toBe(first)

      await fireEvent.keyDown(first, { key: 'ArrowUp' })
      expect(document.activeElement).toBe(last)
    })

    it('follows a disabled flag that changes after mount in the arrow-key order', async () => {
      const Toggle = defineComponent({
        components: { Accordion, AccordionItem, AccordionTrigger, AccordionContent },
        setup: () => ({ off: ref(false) }),
        template: `
        <button type="button" data-testid="flip" @click="off = !off">flip</button>
        <Accordion>
          <AccordionItem value="a"><AccordionTrigger>Alpha</AccordionTrigger><AccordionContent>A</AccordionContent></AccordionItem>
          <AccordionItem value="b" :disabled="off"><AccordionTrigger>Beta</AccordionTrigger><AccordionContent>B</AccordionContent></AccordionItem>
          <AccordionItem value="c"><AccordionTrigger>Gamma</AccordionTrigger><AccordionContent>C</AccordionContent></AccordionItem>
        </Accordion>
      `
      })
      const view = render(Toggle)
      const alpha = trigger(view, 'Alpha')
      alpha.focus()
      await fireEvent.keyDown(alpha, { key: 'ArrowDown' })
      expect(document.activeElement).toBe(trigger(view, 'Beta'))
      await fireEvent.click(view.getByTestId('flip'))
      alpha.focus()
      await fireEvent.keyDown(alpha, { key: 'ArrowDown' })
      expect(document.activeElement).toBe(trigger(view, 'Gamma'))
    })

    it('moves focus in DOM order even when an item mounts after its later siblings', async () => {
      const Late = defineComponent({
        components: { Accordion, AccordionItem, AccordionTrigger, AccordionContent },
        setup: () => ({ shown: ref(false) }),
        template: `
        <button type="button" data-testid="show" @click="shown = true">show</button>
        <Accordion>
          <AccordionItem value="a"><AccordionTrigger>Alpha</AccordionTrigger><AccordionContent>A</AccordionContent></AccordionItem>
          <AccordionItem v-if="shown" value="b"><AccordionTrigger>Beta</AccordionTrigger><AccordionContent>B</AccordionContent></AccordionItem>
          <AccordionItem value="c"><AccordionTrigger>Gamma</AccordionTrigger><AccordionContent>C</AccordionContent></AccordionItem>
        </Accordion>
      `
      })
      const view = render(Late)
      await fireEvent.click(view.getByTestId('show'))
      const alpha = trigger(view, 'Alpha')
      alpha.focus()
      await fireEvent.keyDown(alpha, { key: 'ArrowDown' })
      expect(document.activeElement).toBe(trigger(view, 'Beta'))
      await fireEvent.keyDown(trigger(view, 'Beta'), { key: 'ArrowDown' })
      expect(document.activeElement).toBe(trigger(view, 'Gamma'))
    })

    it('Home and End jump focus to the first / last enabled trigger', async () => {
      const view = render(host())
      const first = trigger(view, 'What is Azion')
      const middle = trigger(view, 'How does pricing work')
      const last = trigger(view, 'Enterprise support')

      middle.focus()
      await fireEvent.keyDown(middle, { key: 'End' })
      expect(document.activeElement).toBe(last)

      await fireEvent.keyDown(last, { key: 'Home' })
      expect(document.activeElement).toBe(first)
    })

    // ---- Trigger anatomy ---------------------------------------------------------------
    it('wraps the trigger button in an h3 by default and honors the headingLevel prop', () => {
      const Leveled = defineComponent({
        components: { Accordion, AccordionItem, AccordionTrigger, AccordionContent },
        template: `
        <Accordion>
          <AccordionItem value="one">
            <AccordionTrigger :heading-level="2">Level two heading</AccordionTrigger>
            <AccordionContent>Body</AccordionContent>
          </AccordionItem>
        </Accordion>
      `
      })

      const view = render(host())
      expect(trigger(view, 'What is Azion').closest('h3')).not.toBeNull()

      const leveled = render(Leveled)
      expect(
        leveled.getByRole('button', { name: /Level two heading/ }).closest('h2')
      ).not.toBeNull()
    })

    it('renders a decorative chevron marked aria-hidden inside each trigger', () => {
      const view = render(host())
      const chevron = within(trigger(view, 'What is Azion')).getByTestId(
        'accordion-trigger__chevron'
      )
      expect(chevron.getAttribute('aria-hidden')).toBe('true')
    })

    it('pads the content body by default and drops the padding when padded is false', () => {
      const padded = render(
        defineComponent({
          components: { Accordion, AccordionItem, AccordionTrigger, AccordionContent },
          template: `
            <Accordion type="multiple" :default-value="['a', 'b']" icon-position="leading" size="large">
              <AccordionItem value="a">
                <AccordionTrigger>Logs</AccordionTrigger>
                <AccordionContent data-testid="text">Text</AccordionContent>
              </AccordionItem>
              <AccordionItem value="b">
                <AccordionTrigger>Raw</AccordionTrigger>
                <AccordionContent :padded="false" data-testid="flush">Log</AccordionContent>
              </AccordionItem>
            </Accordion>
          `
        })
      )
      const body = padded.getByTestId('text').firstElementChild?.firstElementChild as HTMLElement
      expect(body.hasAttribute('data-padded')).toBe(true)
      expect(body.dataset['iconPosition']).toBe('leading')
      expect(body.dataset['size']).toBe('large')
      const flush = padded.getByTestId('flush').firstElementChild?.firstElementChild as HTMLElement
      expect(flush.hasAttribute('data-padded')).toBe(false)
    })

    // ---- Accessibility --------------------------------------------------------------------
    it('has no axe violations closed and with an item open', async () => {
      const view = render(host({ defaultValue: 'overview' }))
      await expectNoA11yViolations(view.container)
    })

    // ---- Story fixtures render through the real compound -----------------------------------
    it('renders the Default story with its default-value item open', async () => {
      const view = render(Default)

      await waitFor(() => {
        expect(
          view.getByRole('button', { name: /What is Azion/ }).getAttribute('aria-expanded')
        ).toBe('true')
      })
      expect(regions()[0].textContent).toContain('Azion runs your code at the edge')
    })

    it('renders the Multiple story with its two default-value items open at once', async () => {
      render(Multiple)

      // The story sets :default-value="['overview', 'pricing']" on type=multiple.
      await waitFor(() => expect(regions()).toHaveLength(2))
      const texts = regions().map((region) => region.textContent ?? '')
      expect(texts.join(' ')).toContain('Azion runs your code at the edge')
      expect(texts.join(' ')).toContain('Pay only for what you use')
    })
  })

  describe('examples', () => {
    it('puts the chevron before the title in the LeadingChevron example', async () => {
      const view = render(LeadingChevron)

      expect(view.getByTestId('accordion').getAttribute('data-icon-position')).toBe('leading')
      for (const button of view.getAllByRole('button')) {
        expect(button.getAttribute('data-icon-position')).toBe('leading')
      }
      await expectNoA11yViolations(view.container)
    })

    it('renders the whole scale in order in the Sizes example', () => {
      const sizes = render(Sizes)
        .getAllByTestId('accordion')
        .map((root) => root.getAttribute('data-size'))
      expect(sizes).toEqual(['medium', 'large'])
    })

    it('disables exactly the middle item in the Disabled example', () => {
      const view = render(Disabled)
      const disabled = view
        .getAllByRole('button')
        .map((button) => button.getAttribute('aria-disabled') === 'true')
      expect(disabled).toEqual([false, true, false])
    })
  })

  describe('AccordionTrigger on devices', () => {
    it('lets its label shrink so long trigger content truncates instead of overflowing', () => {
      const view = render(Default)
      const trigger = view.getAllByRole('button')[0]

      expect(trigger?.firstElementChild?.className).toContain('min-w-0')
    })
  })
})

describeAccordionPattern(Default)
