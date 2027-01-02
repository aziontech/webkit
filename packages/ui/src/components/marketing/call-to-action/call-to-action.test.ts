import { render } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'
import { nextTick, ref } from 'vue'

import Announcement from '../../../../examples/call-to-action/announcement.vue'
import Default from '../../../../examples/call-to-action/default.vue'
import Lead from '../../../../examples/call-to-action/lead.vue'
import PrimaryExample from '../../../../examples/call-to-action/primary.vue'
import Split from '../../../../examples/call-to-action/split.vue'
import WithEyebrow from '../../../../examples/call-to-action/with-eyebrow.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import CallToAction from './call-to-action.vue'

const TESTID = 'call-to-action'

const TITLE = 'Ship your first application today.'
const DESCRIPTION = 'Deploy to every edge location in seconds. No credit card required.'
const EYEBROW = 'Get started'

describe('CallToAction', () => {
  it.each([
    ['Default', Default, 'panel'],
    ['Split', Split, 'split'],
    ['Lead', Lead, 'lead'],
    ['Announcement', Announcement, 'announcement'],
    ['Primary', PrimaryExample, 'primary']
  ] as const)('renders the %s example in the register its name says', (_name, example, variant) => {
    const { getByTestId } = render(example)

    expect(getByTestId(TESTID)).toHaveAttribute('data-variant', variant)
  })

  it('puts the muted second headline line in the Split and Lead examples', () => {
    for (const example of [Split, Lead]) {
      const { getByRole, unmount } = render(example)
      expect(getByRole('heading', { level: 2 }).querySelectorAll('span').length).toBeGreaterThan(1)
      unmount()
    }
  })

  it('draws the overline above the headline in the WithEyebrow example', () => {
    const { getByText } = render(WithEyebrow)

    expect(getByText('Get started')).toBeInTheDocument()
  })

  it('has no a11y violations in the Split and Lead examples', async () => {
    for (const example of [Split, Lead]) {
      const { container, unmount } = render(example)
      await expectNoA11yViolations(container)
      unmount()
    }
  })

  it('keeps the panel actions right after the copy, never pushed to the far edge of a wide band', () => {
    const { getByRole } = render(CallToAction, {
      props: { title: TITLE, description: DESCRIPTION },
      slots: { actions: '<button type="button">Start for free</button>' }
    })
    const row = getByRole('button', { name: 'Start for free' }).parentElement!.parentElement!

    expect(row.classList.contains('md:justify-start')).toBe(true)
    expect(row.className).not.toContain('justify-between')
  })

  it('sets the panel copy in a fixed measure, so the actions start at the same place whatever the headline length', () => {
    const { getByRole } = render(CallToAction, {
      props: { title: TITLE, description: DESCRIPTION },
      slots: { actions: '<button type="button">Start for free</button>' }
    })
    const row = getByRole('button', { name: 'Start for free' }).parentElement!.parentElement!
    const copy = row.firstElementChild!

    expect(copy.classList.contains('md:flex-1')).toBe(true)
    expect(copy.classList.contains('md:max-w-(--layout-measure-content)')).toBe(true)
  })

  it('renders the panel under the default testid', () => {
    const { getByTestId } = render(CallToAction, { props: { title: TITLE } })

    expect(getByTestId(TESTID)).toBeInTheDocument()
  })

  it('lets a consumer data-testid win over the fallback', () => {
    const { getByTestId, queryByTestId } = render(CallToAction, {
      props: { title: TITLE },
      attrs: { 'data-testid': 'closing-cta' }
    })

    expect(getByTestId('closing-cta')).toBeInTheDocument()
    expect(queryByTestId(TESTID)).toBeNull()
  })

  it('renders the title as the panel heading', () => {
    const { getByRole } = render(CallToAction, { props: { title: TITLE } })
    const heading = getByRole('heading', { level: 2 })

    expect(heading).toMatchTextContent(TITLE)
  })

  it('labels the section with its heading', () => {
    const { getByTestId, getByRole } = render(CallToAction, { props: { title: TITLE } })
    const root = getByTestId(TESTID)

    expect(root.tagName).toBe('SECTION')
    expect(getByRole('region', { name: TITLE })).toBe(root)
    expect(getByRole('heading', { level: 2 })).toMatchTextContent(TITLE)
  })

  it('exposes the panel as a named landmark', () => {
    const { getByRole, getByTestId } = render(CallToAction, { props: { title: TITLE } })

    expect(getByRole('region', { name: TITLE })).toBe(getByTestId(TESTID))
  })

  it('renders the description under the headline', () => {
    const { getByText } = render(CallToAction, {
      props: { title: TITLE, description: DESCRIPTION }
    })

    expect(getByText(DESCRIPTION)).toBeInTheDocument()
  })

  it('renders no description paragraph when neither the prop nor the slot is given', () => {
    const { container } = render(CallToAction, { props: { title: TITLE } })

    expect(container.querySelector('p')).toBeNull()
  })

  it('lets the default slot replace the description prop', () => {
    const { getByText, queryByText } = render(CallToAction, {
      props: { title: TITLE, description: DESCRIPTION },
      slots: { default: 'Talk to us before you commit.' }
    })

    expect(getByText('Talk to us before you commit.')).toBeInTheDocument()
    expect(queryByText(DESCRIPTION)).toBeNull()
  })

  it('renders the eyebrow only when it is set', () => {
    const { queryByText } = render(CallToAction, { props: { title: TITLE } })

    expect(queryByText(EYEBROW)).toBeNull()
  })

  it('renders the eyebrow above the headline when it is set', () => {
    const { getByText } = render(CallToAction, { props: { title: TITLE, eyebrow: EYEBROW } })

    expect(getByText(EYEBROW)).toBeInTheDocument()
  })

  it('renders the controls placed in the actions slot', () => {
    const { getByRole } = render(CallToAction, {
      props: { title: TITLE },
      slots: { actions: '<button type="button">Start for free</button>' }
    })

    expect(getByRole('button', { name: 'Start for free' })).toBeInTheDocument()
  })

  it('renders no control when the actions slot is not passed', () => {
    const { container } = render(CallToAction, { props: { title: TITLE } })

    expect(container.querySelector('button')).toBeNull()
  })

  it('forwards a consumer class onto the root', () => {
    const { getByTestId } = render(CallToAction, {
      props: { title: TITLE },
      attrs: { class: 'max-w-(--container-4xl)' }
    })

    expect(getByTestId(TESTID).className).toContain('max-w-(--container-4xl)')
  })

  it('has no a11y violations with a full panel', async () => {
    const { container } = render(CallToAction, {
      props: { title: TITLE, description: DESCRIPTION, eyebrow: EYEBROW },
      slots: { actions: '<button type="button">Start for free</button>' }
    })

    await expectNoA11yViolations(container)
  })

  it('carries its register on the root', () => {
    const { getByTestId } = render(CallToAction, { props: { title: TITLE } })

    expect(getByTestId(TESTID)).toHaveAttribute('data-variant', 'panel')
  })

  it('carries the split register on the root when asked for it', () => {
    const { getByTestId } = render(CallToAction, { props: { title: TITLE, variant: 'split' } })

    expect(getByTestId(TESTID)).toHaveAttribute('data-variant', 'split')
  })

  it('reads the two-tone headline as one heading', () => {
    const { getByRole } = render(CallToAction, {
      props: { title: 'Build once.', titleMuted: 'Run anywhere.', variant: 'split' }
    })
    const headings = getByRole('heading', { level: 2 })

    expect(headings).toMatchTextContent('Build once.')
    expect(headings).toMatchTextContent('Run anywhere.')
  })

  it('renders no muted line when titleMuted is not set', () => {
    const { getByRole } = render(CallToAction, { props: { title: TITLE, variant: 'split' } })

    expect(getByRole('heading', { level: 2 }).querySelectorAll('span')).toHaveLength(1)
  })

  it('renders the aside control in the split register', () => {
    const { getByRole } = render(CallToAction, {
      props: { title: TITLE, variant: 'split' },
      slots: { aside: '<button type="button">Talk to our team</button>' }
    })

    expect(getByRole('button', { name: 'Talk to our team' })).toBeInTheDocument()
  })

  it('ignores the aside slot in the panel register', () => {
    const { queryByRole } = render(CallToAction, {
      props: { title: TITLE },
      slots: { aside: '<button type="button">Talk to our team</button>' }
    })

    expect(queryByRole('button', { name: 'Talk to our team' })).toBeNull()
  })

  it('floors both controls in the split register', () => {
    const { getByRole } = render(CallToAction, {
      props: {
        title: TITLE,
        titleMuted: 'Run anywhere.',
        variant: 'split',
        description: DESCRIPTION
      },
      slots: {
        actions: '<button type="button">Start for free</button>',
        aside: '<button type="button">Talk to our team</button>'
      }
    })

    expect(getByRole('button', { name: 'Start for free' })).toBeInTheDocument()
    expect(getByRole('button', { name: 'Talk to our team' })).toBeInTheDocument()
  })

  it('renders no aside paragraph when the split register carries no description', () => {
    const { container } = render(CallToAction, { props: { title: TITLE, variant: 'split' } })

    expect(container.querySelector('p')).toBeNull()
  })

  it('carries the lead register on the root when asked for it', () => {
    const { getByTestId } = render(CallToAction, { props: { title: TITLE, variant: 'lead' } })

    expect(getByTestId(TESTID)).toHaveAttribute('data-variant', 'lead')
  })

  it('reads the two-tone headline as one heading in the lead register', () => {
    const { getByRole } = render(CallToAction, {
      props: { title: 'Built by you,', titleMuted: 'or your agents.', variant: 'lead' }
    })
    const heading = getByRole('heading', { level: 2 })

    expect(heading).toMatchTextContent('Built by you,')
    expect(heading).toMatchTextContent('or your agents.')
    expect(heading.querySelectorAll('span')).toHaveLength(2)
  })

  it('renders the description under the headline in the lead register', () => {
    const { getByText } = render(CallToAction, {
      props: { title: TITLE, description: DESCRIPTION, variant: 'lead' }
    })

    expect(getByText(DESCRIPTION)).toBeInTheDocument()
  })

  it('renders every control from the actions slot in the lead register', () => {
    const { getByRole } = render(CallToAction, {
      props: { title: TITLE, variant: 'lead' },
      slots: {
        actions:
          '<button type="button">Deploy now</button><button type="button">Read the docs</button>'
      }
    })

    expect(getByRole('button', { name: 'Deploy now' })).toBeInTheDocument()
    expect(getByRole('button', { name: 'Read the docs' })).toBeInTheDocument()
  })

  it('ignores the aside slot in the lead register', () => {
    const { queryByRole } = render(CallToAction, {
      props: { title: TITLE, variant: 'lead' },
      slots: { aside: '<button type="button">Talk to our team</button>' }
    })

    expect(queryByRole('button', { name: 'Talk to our team' })).toBeNull()
  })

  it.each(['panel', 'announcement', 'primary'] as const)(
    'draws no muted line in %s and warns in development that titleMuted is ignored',
    (variant) => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      try {
        const { queryByText } = render(CallToAction, {
          props: { title: TITLE, titleMuted: 'Run anywhere.', variant }
        })

        expect(queryByText('Run anywhere.')).toBeNull()
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('titleMuted is not drawn'))
      } finally {
        warn.mockRestore()
      }
    }
  )

  it('does not warn about titleMuted in split or lead', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      render(CallToAction, {
        props: { title: TITLE, titleMuted: 'Run anywhere.', variant: 'lead' }
      })
      render(CallToAction, {
        props: { title: TITLE, titleMuted: 'Run anywhere.', variant: 'split' }
      })

      expect(warn).not.toHaveBeenCalledWith(expect.stringContaining('titleMuted'))
    } finally {
      warn.mockRestore()
    }
  })

  it('has no a11y violations in the lead register', async () => {
    const { container } = render(CallToAction, {
      props: {
        title: 'Built by you,',
        titleMuted: 'or your agents.',
        description: DESCRIPTION,
        eyebrow: EYEBROW,
        variant: 'lead'
      },
      slots: { actions: '<button type="button">Deploy now</button>' }
    })

    await expectNoA11yViolations(container)
  })

  it('has no a11y violations in the split register', async () => {
    const { container } = render(CallToAction, {
      props: {
        title: 'Build once.',
        titleMuted: 'Run anywhere.',
        description: DESCRIPTION,
        eyebrow: EYEBROW,
        variant: 'split'
      },
      slots: {
        actions: '<button type="button">Start for free</button>',
        aside: '<button type="button">Talk to our team</button>'
      }
    })

    await expectNoA11yViolations(container)
  })

  describe('primary', () => {
    it('carries the primary register on the root', () => {
      const { getByTestId } = render(CallToAction, { props: { title: TITLE, variant: 'primary' } })

      expect(getByTestId(TESTID)).toHaveAttribute('data-variant', 'primary')
    })

    it('renders the title as the band heading and the description under it', () => {
      const { getByRole, getByText } = render(CallToAction, {
        props: { title: TITLE, description: DESCRIPTION, variant: 'primary' }
      })

      expect(getByRole('heading', { level: 2 })).toMatchTextContent(TITLE)
      expect(getByText(DESCRIPTION)).toBeInTheDocument()
    })

    it('does not draw the eyebrow', () => {
      const { queryByText } = render(CallToAction, {
        props: { title: TITLE, eyebrow: EYEBROW, variant: 'primary' }
      })

      expect(queryByText(EYEBROW)).toBeNull()
    })

    it('renders the controls from the actions slot', () => {
      const { getByRole } = render(CallToAction, {
        props: { title: TITLE, variant: 'primary' },
        slots: { actions: '<button type="button">Start free</button>' }
      })

      expect(getByRole('button', { name: 'Start free' })).toBeInTheDocument()
    })

    it('renders the background and bottom slots', () => {
      const { getByText } = render(CallToAction, {
        props: { title: TITLE, variant: 'primary' },
        slots: { background: '<i>texture</i>', bottom: '<p>floor strip</p>' }
      })

      expect(getByText('texture')).toBeInTheDocument()
      expect(getByText('floor strip')).toBeInTheDocument()
    })

    it('ignores the background and bottom slots outside the primary register', () => {
      const { queryByText } = render(CallToAction, {
        props: { title: TITLE },
        slots: { background: '<i>texture</i>', bottom: '<p>floor strip</p>' }
      })

      expect(queryByText('texture')).toBeNull()
      expect(queryByText('floor strip')).toBeNull()
    })

    it('has no a11y violations', async () => {
      const { container } = render(CallToAction, {
        props: { title: TITLE, description: DESCRIPTION, variant: 'primary' },
        slots: { actions: '<button type="button">Start free</button>' }
      })

      await expectNoA11yViolations(container)
    })
  })

  describe('slot presence', () => {
    it('follows a v-if slot that appears and disappears after mount', async () => {
      const shown = ref(false)
      const { queryByTestId } = render({
        components: { CallToAction },
        setup: () => ({ shown }),
        template: `<CallToAction title="Start now"><template v-if="shown" #default><span data-testid="probe">Slotted</span></template></CallToAction>`
      })
      expect(queryByTestId('probe')).toBeNull()

      shown.value = true
      await nextTick()
      expect(queryByTestId('probe')).not.toBeNull()
      expect(queryByTestId('probe')).not.toBeNull()

      shown.value = false
      await nextTick()
      expect(queryByTestId('probe')).toBeNull()
      expect(queryByTestId('probe')).toBeNull()
    })

    it('carries the announcement register on the root when asked for it', () => {
      const { getByTestId } = render(CallToAction, {
        props: { title: TITLE, variant: 'announcement' }
      })

      expect(getByTestId(TESTID)).toHaveAttribute('data-variant', 'announcement')
    })

    it('renders the announcement, its eyebrow, its actions and its note in the announcement register', () => {
      const { getByRole, getByText } = render(CallToAction, {
        props: {
          title: TITLE,
          eyebrow: EYEBROW,
          description: DESCRIPTION,
          variant: 'announcement'
        },
        slots: { actions: '<button type="button">Read the announcement</button>' }
      })

      expect(getByRole('heading', { level: 2, name: TITLE })).toBeInTheDocument()
      expect(getByText(EYEBROW)).toBeInTheDocument()
      expect(getByText(DESCRIPTION)).toBeInTheDocument()
      expect(getByRole('button', { name: 'Read the announcement' })).toBeInTheDocument()
    })

    it('lets the default slot replace the note in the announcement register', () => {
      const { getByRole, queryByText } = render(CallToAction, {
        props: { title: TITLE, description: DESCRIPTION, variant: 'announcement' },
        slots: { default: '<a href="https://example.com/changelog">the rollout schedule</a>' }
      })

      expect(getByRole('link', { name: 'the rollout schedule' })).toBeInTheDocument()
      expect(queryByText(DESCRIPTION)).toBeNull()
    })

    it('renders no note column in the announcement register without a description', () => {
      const { container } = render(CallToAction, {
        props: { title: TITLE, variant: 'announcement' }
      })

      expect(container.querySelector('p')).toBeNull()
    })

    it('has no a11y violations in the announcement register', async () => {
      const { container } = render(CallToAction, {
        props: {
          title: TITLE,
          eyebrow: EYEBROW,
          description: DESCRIPTION,
          variant: 'announcement'
        },
        slots: { actions: '<button type="button">Read the announcement</button>' }
      })

      await expectNoA11yViolations(container)
    })
  })
})
