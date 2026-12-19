import userEvent from '@testing-library/user-event'
import { fireEvent, render, waitFor } from '@testing-library/vue'
import axe from 'axe-core'
import { describe, expect, it } from 'vitest'

import { expectNoA11yViolations } from '../../../test/axe'
import { UNSAFE_URLS } from '../../../test/unsafe-urls'
import Citation from './citation.vue'

const sources = [
  {
    title: 'Real-Time Purge',
    href: 'https://www.azion.com/en/documentation/',
    description: 'Removes cached objects from every data center in seconds.',
    site: 'Azion',
    publisher: 'Acme Inc.',
    publishedAt: '2019-06-16'
  },
  { title: 'aziontech/azion', href: 'https://github.com/aziontech/azion', publisher: 'Acme Inc.' },
  { title: 'HTTP Caching', href: 'https://www.w3.org/Protocols/' }
]

const card = (testId = 'citation') =>
  document.body.querySelector<HTMLElement>(`[data-testid="${testId}__card"]`)

describe('Citation', () => {
  it('renders the fallback data-testid and lets a consumer override it', () => {
    expect(
      render(Citation, { props: { indexes: [1], sources } }).getByTestId('citation')
    ).toHaveAttribute('data-slot', 'citation')
    expect(
      render(Citation, {
        props: { indexes: [1], sources },
        attrs: { 'data-testid': 'mine' }
      }).getByTestId('mine__chip')
    ).toBeTruthy()
  })

  it('shows the site name and its mark on the chip, the site first in the name', () => {
    const { getByRole } = render(Citation, { props: { indexes: [1], sources } })
    const chip = getByRole('button', { name: 'Source 1, Azion: Real-Time Purge' })
    expect(chip).toMatchTextContent('Azion')
    expect(chip.querySelector('[data-testid="sources-mark"]')).toHaveAttribute('data-letter', 'A')
  })

  it('falls back to the host without www when the source has no site name', () => {
    const { getByRole } = render(Citation, { props: { indexes: [3], sources } })
    expect(getByRole('button', { name: 'Source 3, w3.org: HTTP Caching' })).toMatchTextContent(
      'w3.org'
    )
  })

  it('renders an unresolved number as a plain note', () => {
    const { getByRole, queryByRole } = render(Citation, { props: { indexes: [4], sources } })
    expect(queryByRole('button')).toBeNull()
    expect(getByRole('note', { name: 'Source 4' })).toMatchTextContent('4')
  })

  it('opens a card with the mark, the linked title and the site, publisher and date on click', async () => {
    const { getByRole } = render(Citation, { props: { indexes: [1], sources } })
    const chip = getByRole('button')
    await userEvent.click(chip)
    expect(chip).toHaveAttribute('aria-expanded', 'true')
    const panel = card()!
    expect(panel).toMatchTextContent('Azion')
    expect(panel.querySelector('[data-testid="citation__item__line"]')).toMatchTextContent(
      'Azion · Acme Inc. · Jun 16, 2019'
    )
    expect(panel.querySelector('[data-testid="citation__item"] [data-size="small"]')).not.toBeNull()
    expect(panel).not.toMatchTextContent('Removes cached objects')
    const link = panel.querySelector('a')!
    expect(link).toHaveAttribute('href', 'https://www.azion.com/en/documentation/')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('opens the card on hover', async () => {
    const { getByRole } = render(Citation, { props: { indexes: [2], sources } })
    await userEvent.hover(getByRole('button'))
    await waitFor(() => expect(card()).not.toBeNull())
    expect(card()).toMatchTextContent('aziontech/azion')
  })

  it('closes on Escape and on a press outside', async () => {
    const { getByRole } = render(Citation, { props: { indexes: [1], sources } })
    const chip = getByRole('button')
    await fireEvent.click(chip)
    expect(card()).not.toBeNull()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(chip).toHaveAttribute('aria-expanded', 'false'))
    await fireEvent.click(chip)
    expect(chip).toHaveAttribute('aria-expanded', 'true')
    await fireEvent.pointerDown(document.body)
    expect(chip).toHaveAttribute('aria-expanded', 'false')
  })

  it('counts the extra sources on the chip and stacks every one in the card', async () => {
    const { getByRole, getByTestId } = render(Citation, {
      props: { indexes: [1, 2, 3], sources }
    })
    const chip = getByRole('button', { name: 'Azion +2, sources 1, 2, 3' })
    expect(getByTestId('citation__more')).toMatchTextContent('+2')
    await fireEvent.click(chip)
    const panel = card()!
    const items = panel.querySelectorAll(
      '[data-testid="citation__row"] [data-testid="citation__item"]'
    )
    expect(items).toHaveLength(3)
    expect(items[0]).toMatchTextContent('Real-Time Purge')
    expect(items[1]).toMatchTextContent('github.com')
    expect(items[2]).toMatchTextContent('w3.org')
    expect(panel.querySelectorAll('a')).toHaveLength(3)
    expect(panel.querySelector('[data-testid^="citation__p"]')).toBeNull()
    expect(panel.querySelectorAll('button')).toHaveLength(0)
  })

  it('leaves out the publisher or the date the source does not have', async () => {
    const { getByRole } = render(Citation, { props: { indexes: [2, 3], sources } })
    await fireEvent.click(getByRole('button'))
    const metas = card()!.querySelectorAll('[data-testid="citation__item__line"]')
    expect(metas).toHaveLength(2)
    expect(metas[0]).toMatchTextContent(/^github\.com · Acme Inc\.$/)
    expect(metas[1]).toMatchTextContent(/^w3\.org$/)
  })

  it('draws the rows as the Sources rows, with the hover fill and a divider between them', async () => {
    const { getByRole } = render(Citation, { props: { indexes: [1, 2], sources } })
    await fireEvent.click(getByRole('button'))
    const panel = card()!
    const link = panel.querySelector<HTMLElement>('a[data-testid="citation__item"]')!
    expect(link).toHaveAttribute('data-link', '')
    expect(link.className).toContain('data-[link]:hover:bg-(--bg-hover)')
    expect(link.className).toContain('no-underline')
    expect(panel.innerHTML).not.toContain('hover:underline')
    expect(panel.querySelector('ol')).toHaveClass('divide-y')
    expect(panel.querySelectorAll('[data-testid="citation__row"]')).toHaveLength(2)
  })

  it('moves Tab from the chip through every link in the card', async () => {
    const { getByRole } = render(Citation, { props: { indexes: [1, 2], sources } })
    const chip = getByRole('button')
    await fireEvent.click(chip)
    chip.focus()
    await userEvent.tab()
    const links = card()!.querySelectorAll('a')
    expect(document.activeElement).toBe(links[0])
    await userEvent.tab()
    expect(document.activeElement).toBe(links[1])
  })

  it.each(UNSAFE_URLS)('shows the title as plain text for the unsafe href %j', async (href) => {
    const { getByRole } = render(Citation, {
      props: { indexes: [1], sources: [{ title: 'Poisoned', href }] }
    })
    await fireEvent.click(getByRole('button'))
    expect(card()!.querySelector('a')).toBeNull()
    expect(card()).toMatchTextContent('Poisoned')
  })

  it.each([[[1]], [[3]], [[1, 2, 3]]])(
    'keeps the visible chip text inside its name, the letter mark drawn as a picture (%o)',
    async (indexes) => {
      const { container } = render(Citation, { props: { indexes, sources } })
      const results = await axe.run(container, {
        runOnly: { type: 'rule', values: ['label-content-name-mismatch'] }
      })
      expect(results.violations).toEqual([])
      expect(results.passes.map((rule) => rule.id)).toContain('label-content-name-mismatch')
    }
  )

  it('has no axe violations, closed and open', async () => {
    const { container, getByRole } = render(Citation, { props: { indexes: [1, 2], sources } })
    await expectNoA11yViolations(container)
    await fireEvent.click(getByRole('button'))
    await expectNoA11yViolations(card()!)
  })
})
