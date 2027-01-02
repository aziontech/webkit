import userEvent from '@testing-library/user-event'
import { render, waitFor, within } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'

import Framed from '../../../../examples/faq/framed.vue'
import RichAnswer from '../../../../examples/faq/rich-answer.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import Faq from './faq.vue'

const TESTID = 'faq'
const TITLE = 'Frequently asked questions'

const items = [
  {
    value: 'edge',
    question: 'What is edge computing?',
    answer: 'Running your code in the locations closest to your users.'
  },
  {
    value: 'pricing',
    question: 'How does pricing work?',
    answer: 'You pay for what you use, with no upfront commitment.'
  },
  {
    value: 'trial',
    question: 'Is there a free tier?',
    answer: 'Yes, every core feature is available on the free tier.'
  }
]

const band = (props: Record<string, unknown> = {}) =>
  render(Faq, { props: { title: TITLE, items, ...props } })

describe('Faq', () => {
  it('renders the band under the default testid', () => {
    const { getByTestId } = band()

    expect(getByTestId(TESTID)).toBeInTheDocument()
  })

  it('lets a consumer data-testid win over the fallback', () => {
    const { getByTestId, queryByTestId } = render(Faq, {
      props: { title: TITLE, items },
      attrs: { 'data-testid': 'pricing-faq' }
    })

    expect(getByTestId('pricing-faq')).toBeInTheDocument()
    expect(queryByTestId(TESTID)).toBeNull()
  })

  it('renders the title as the h2 that names the section', () => {
    const { getByRole, getByTestId } = band()

    const heading = getByRole('heading', { level: 2, name: TITLE })
    expect(heading.id).not.toBe('')
    expect(getByTestId(TESTID).getAttribute('aria-labelledby')).toBe(heading.id)
  })

  it('leaves the section unnamed when no title is set', () => {
    const { getByTestId, queryByRole } = render(Faq, { props: { items } })

    expect(queryByRole('heading', { level: 2 })).toBeNull()
    expect(getByTestId(TESTID).hasAttribute('aria-labelledby')).toBe(false)
  })

  it('renders one question trigger per item, in order', () => {
    const { getAllByRole } = band()

    expect(getAllByRole('button').map((trigger) => trigger.textContent?.trim())).toEqual(
      items.map((item) => item.question)
    )
  })

  it('starts with every answer closed', () => {
    const { getAllByRole, getByText } = band()

    for (const item of items) {
      expect(getByText(item.answer).checkVisibility()).toBe(false)
    }
    for (const trigger of getAllByRole('button')) {
      expect(trigger.getAttribute('aria-expanded')).toBe('false')
    }
  })

  it('reveals the answer of the clicked question and leaves the others closed', async () => {
    const { getByRole, getByText } = band()

    await userEvent.click(getByRole('button', { name: items[1].question }))

    await waitFor(() => expect(getByText(items[1].answer)).toBeVisible())
    expect(getByRole('button', { name: items[1].question }).getAttribute('aria-expanded')).toBe(
      'true'
    )
    expect(getByText(items[1].answer).checkVisibility()).toBe(true)
    expect(getByText(items[0].answer).checkVisibility()).toBe(false)
    expect(getByText(items[2].answer).checkVisibility()).toBe(false)
  })

  it('lets the answer slot replace the rendered answer and hands it the item', async () => {
    const { getByRole, queryByText } = render(Faq, {
      props: { title: TITLE, items },
      slots: {
        answer: (slotProps: { item: (typeof items)[number] }) =>
          h('a', { href: `/docs/${slotProps.item.value}` }, `More about ${slotProps.item.question}`)
      }
    })

    await userEvent.click(getByRole('button', { name: items[0].question }))

    const link = await waitFor(() => getByRole('link', { name: `More about ${items[0].question}` }))
    expect(link).toHaveAttribute('href', '/docs/edge')
    expect(queryByText(items[0].answer)).toBeNull()
  })

  it('keeps a block-level answer inside the padded answer column', async () => {
    const { getByRole, getAllByTestId } = render(Faq, {
      props: { title: TITLE, items },
      slots: {
        answer: () => [h('p', 'Two steps:'), h('ul', [h('li', 'Build'), h('li', 'Deploy')])]
      }
    })

    await userEvent.click(getByRole('button', { name: items[0].question }))

    const answer = await waitFor(() => {
      const open = getAllByTestId('faq__answer').find((part) => part.checkVisibility())
      expect(open).toBeTruthy()
      return open!
    })
    const list = within(answer).getByRole('list')
    expect(answer.tagName).toBe('DIV')
    expect(answer.contains(list)).toBe(true)
    expect(answer.querySelector('p')?.textContent).toBe('Two steps:')
  })

  it('renders no question and no frame when items is empty', () => {
    const { getByTestId, queryAllByRole, queryByTestId } = render(Faq, {
      props: { title: TITLE, items: [] }
    })

    expect(getByTestId(TESTID)).toBeInTheDocument()
    expect(queryAllByRole('button')).toHaveLength(0)
    expect(queryByTestId('registration-frame')).toBeNull()
  })

  it('renders no question when items is omitted', () => {
    const { queryAllByRole } = render(Faq)

    expect(queryAllByRole('button')).toHaveLength(0)
  })

  it('has no a11y violations with a full band', async () => {
    const { container } = band()

    await expectNoA11yViolations(container)
  })

  it('has no a11y violations with an open answer', async () => {
    const { container, getByRole, getByText } = band()

    await userEvent.click(getByRole('button', { name: items[0].question }))
    await waitFor(() => expect(getByText(items[0].answer)).toBeInTheDocument())

    await expectNoA11yViolations(container)
  })

  it('has no a11y violations with an empty band', async () => {
    const { container } = render(Faq, { props: { title: TITLE, items: [] } })

    await expectNoA11yViolations(container)
  })

  it('ends the opened answer of the RichAnswer example on its link', async () => {
    const { getByRole } = render(RichAnswer)

    await userEvent.click(getByRole('button', { name: 'What are the request limits?' }))

    const link = await waitFor(() => getByRole('link', { name: 'Read the limits for every plan' }))
    expect(link).toHaveAttribute('href', 'https://example.com/docs/limits')
  })

  it('draws the registration frame in the Framed example', () => {
    const { getByTestId } = render(Framed)

    expect(getByTestId('registration-frame')).toHaveAttribute('data-borders', 'bottom')
  })

  it('draws no frame of its own by default', () => {
    const { queryByTestId } = render(Faq, { props: { title: TITLE, items } })

    expect(queryByTestId('registration-frame')).toBeNull()
  })

  it('draws its own registration frame when framed', () => {
    const { getByTestId } = render(Faq, { props: { title: TITLE, items, framed: true } })

    expect(getByTestId('registration-frame')).toBeInTheDocument()
  })

  it('hands its top edge to the band above and ticks only the corners of the rule it draws', () => {
    const { getByTestId } = render(Faq, { props: { title: TITLE, items, framed: true } })
    const frame = getByTestId('registration-frame')

    expect(frame).toHaveAttribute('data-borders', 'bottom')
    expect(frame).toHaveAttribute('data-flush', 'top')
    expect(frame).toHaveAttribute('data-marks', 'bottom-start bottom-end')
  })

  it('keeps the heading and the questions in one band when framed', () => {
    const { getByRole } = render(Faq, { props: { title: TITLE, items, framed: true } })

    expect(getByRole('heading', { level: 2 })).toMatchTextContent(TITLE)
    expect(getByRole('button', { name: items[0].question })).toBeInTheDocument()
  })
})
