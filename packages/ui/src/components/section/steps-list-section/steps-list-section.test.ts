import userEvent from '@testing-library/user-event'
import { render } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'
import { h } from 'vue'

import CardExample from '../../../../examples/steps-list-section/card.vue'
import DefaultExample from '../../../../examples/steps-list-section/default.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import StepsListSection from './steps-list-section.vue'

const TESTID = 'steps-list-section'

const steps = [
  { title: 'Application', description: 'Send your profile for the role you want.' },
  { title: 'Screening call', description: 'Talk with a recruiter about the role and your goals.' },
  { title: 'Interviews', description: 'Meet the team you would work with.' },
  { title: 'Offer', description: 'Get an offer and agree on a start date.' }
]

const base = {
  eyebrow: 'Hiring process',
  title: 'From application to offer',
  description: 'Four stages, usually within three weeks.',
  ariaLabel: 'Hiring process stages',
  steps
}

const band = (props: Record<string, unknown> = {}, withScene = false) =>
  render(StepsListSection, {
    props: { ...base, ...props },
    slots: withScene ? { scene: () => h('div', { 'data-testid': 'scene-art' }, 'scene') } : {}
  })

describe('StepsListSection', () => {
  it('renders the band under the default testid and lets a consumer testid win', () => {
    const { getByTestId, unmount } = band()

    expect(getByTestId(TESTID)).toBeInTheDocument()
    unmount()
    const custom = render(StepsListSection, {
      props: base,
      attrs: { 'data-testid': 'careers-steps' }
    })
    expect(custom.getByTestId('careers-steps')).toBeInTheDocument()
    expect(custom.queryByTestId(TESTID)).toBeNull()
  })

  it('marks the root with data-slot steps-list-section and each part with its own data-slot', () => {
    const { getByTestId, getAllByTestId } = band({}, true)

    expect(getByTestId(TESTID)).toHaveAttribute('data-slot', 'steps-list-section')
    expect(getByTestId(`${TESTID}__list`)).toHaveAttribute('data-slot', 'steps-list-section-list')
    expect(getAllByTestId(`${TESTID}__step`)[0]).toHaveAttribute(
      'data-slot',
      'steps-list-section-step'
    )
    expect(getByTestId(`${TESTID}__scene`)).toHaveAttribute('data-slot', 'steps-list-section-scene')
  })

  it('centers the header by default and places it with titleAlign', () => {
    const { container, unmount } = band()

    expect(container.querySelector('[data-slot="module-header"]')).toHaveAttribute(
      'data-align',
      'center'
    )
    unmount()
    const split = band({ titleAlign: 'split' })
    expect(split.container.querySelector('[data-slot="module-header"]')).toHaveAttribute(
      'data-align',
      'split'
    )
  })

  it('names the band region by its title and sets the anchor as its id', () => {
    const { getByRole } = band({ anchor: 'hiring' })

    const region = getByRole('region', { name: base.title })
    expect(region).toHaveAttribute('id', 'hiring')
    expect(getByRole('heading', { level: 2, name: base.title })).toBeInTheDocument()
  })

  it('renders one numbered row per step, in order, with its name as a level-3 heading', () => {
    const { getByRole, getAllByTestId } = band()

    const list = getByRole('list', { name: base.ariaLabel })
    expect(list.tagName).toBe('OL')
    const rows = getAllByTestId(`${TESTID}__step`)
    expect(rows).toHaveLength(steps.length)
    rows.forEach((row, index) => {
      const number = row.querySelector('[aria-hidden="true"]')
      expect(number?.textContent?.trim()).toBe(String(index + 1).padStart(2, '0'))
      expect(row.querySelector('h3')?.textContent?.trim()).toBe(steps[index].title)
      expect(row.querySelector('p')?.textContent?.trim()).toBe(steps[index].description)
    })
  })

  it('leaves the list unnamed when ariaLabel is empty', () => {
    const { getByTestId } = band({ ariaLabel: '' })

    expect(getByTestId(`${TESTID}__list`)).not.toHaveAttribute('aria-label')
  })

  it('draws the scene cell beside the list only when the scene slot is filled', () => {
    const { getByTestId, queryByTestId, unmount } = band({}, true)

    expect(getByTestId(`${TESTID}__scene`)).toContainElement(getByTestId('scene-art'))
    expect(getByTestId(TESTID)).toHaveAttribute('data-scene')
    unmount()
    const bare = band()
    expect(bare.queryByTestId(`${TESTID}__scene`)).toBeNull()
    expect(bare.getByTestId(TESTID)).not.toHaveAttribute('data-scene')
    expect(queryByTestId('scene-art')).toBeNull()
  })

  it('renders only the root without steps or without a title', () => {
    const empty = band({ steps: [] })

    expect(empty.getByTestId(TESTID)).toBeInTheDocument()
    expect(empty.queryByRole('list')).toBeNull()
    expect(empty.getByTestId(TESTID)).not.toHaveAttribute('aria-label')
    empty.unmount()
    const untitled = band({ title: '' })
    expect(untitled.queryByRole('list')).toBeNull()
    expect(untitled.queryByRole('heading')).toBeNull()
  })

  it('keeps the rows under dir="rtl"', () => {
    const { getAllByTestId } = render(
      { render: () => h('div', { dir: 'rtl' }, [h(StepsListSection, base)]) },
      {}
    )

    expect(getAllByTestId(`${TESTID}__step`)).toHaveLength(steps.length)
  })

  it('has no a11y violations without and with a scene', async () => {
    const bare = band()
    await expectNoA11yViolations(bare.container)
    bare.unmount()
    const withScene = band({}, true)
    await expectNoA11yViolations(withScene.container)
  })
  it('lays the steps out as numbered cards with variant card, joined by hidden rules', () => {
    const { getByTestId, getAllByTestId, container } = band({ variant: 'card' })

    expect(getByTestId(TESTID)).toHaveAttribute('data-variant', 'card')
    const list = getByTestId(`${TESTID}__list`)
    expect(list.tagName).toBe('OL')
    expect(list).toHaveAttribute('aria-label', base.ariaLabel)
    expect(list).toHaveAttribute('data-columns', '4')
    const cards = getAllByTestId(`${TESTID}__step`)
    expect(cards).toHaveLength(steps.length)
    expect(cards[0].querySelector('h3')?.textContent?.trim()).toBe(steps[0].title)
    const rules = container.querySelectorAll('[data-slot="steps-list-section-rule"]')
    expect(rules).toHaveLength(steps.length - 1)
    rules.forEach((rule) => expect(rule).toHaveAttribute('aria-hidden', 'true'))
  })

  it('picks three or four columns by the fewest empty cells in the last row', () => {
    const three = band({ variant: 'card', steps: steps.slice(0, 3) })
    expect(three.getByTestId(`${TESTID}__list`)).toHaveAttribute('data-columns', '3')
    three.unmount()
    const six = band({
      variant: 'card',
      steps: [...steps, ...steps.slice(0, 2)].map((step, index) => ({
        ...step,
        title: `${step.title} ${index}`
      }))
    })
    expect(six.getByTestId(`${TESTID}__list`)).toHaveAttribute('data-columns', '3')
  })

  it('draws no scene cell in the card variant', () => {
    const { queryByTestId, getByTestId } = band({ variant: 'card' }, true)

    expect(queryByTestId(`${TESTID}__scene`)).toBeNull()
    expect(getByTestId(TESTID)).not.toHaveAttribute('data-scene')
  })

  it('shows the primaryAction button beside the header only with a label and a link', () => {
    const action = { label: 'Become a partner', href: 'https://example.com/partners' }
    const { getByRole, unmount } = band({ variant: 'card', primaryAction: action })

    expect(getByRole('link', { name: action.label })).toHaveAttribute('href', action.href)
    unmount()
    const bare = band({ primaryAction: { label: 'Become a partner', href: '' } })
    expect(bare.queryByRole('link')).toBeNull()
  })

  it('reaches the header button with Tab and follows it with Enter', async () => {
    const user = userEvent.setup()
    const action = { label: 'Become a partner', href: 'https://example.com/partners' }
    const { getByRole } = band({ variant: 'card', primaryAction: action })
    const link = getByRole('link', { name: action.label })
    let followed = 0
    link.addEventListener('click', () => (followed += 1))

    await user.tab()
    expect(link).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(followed).toBe(1)
  })

  it('marks the card list data-started once it is in view', async () => {
    const { getByTestId } = band({ variant: 'card' })
    const list = getByTestId(`${TESTID}__list`)

    list.scrollIntoView()
    await vi.waitFor(() => expect(list).toHaveAttribute('data-started'))
  })

  it('has no a11y violations in the card variant with a header button', async () => {
    const { container } = band({
      variant: 'card',
      primaryAction: { label: 'Become a partner', href: 'https://example.com/partners' }
    })
    await expectNoA11yViolations(container)
  })

  describe('examples', () => {
    it.each([
      ['default', DefaultExample, 'list'],
      ['card', CardExample, 'card']
    ] as const)('renders the %s example with variant=%s', (_name, example, variant) => {
      const { getByTestId, getAllByTestId } = render(example)

      expect(getByTestId(TESTID)).toHaveAttribute('data-variant', variant)
      expect(getAllByTestId(`${TESTID}__step`)).toHaveLength(4)
    })

    it('draws the header button in the card example', () => {
      const { getByRole } = render(CardExample)

      expect(getByRole('link', { name: /Become a partner/ })).toBeInTheDocument()
    })
  })
})
