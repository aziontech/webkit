import { render } from '@testing-library/vue'
import { beforeEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'

import PageSkeleton from '../../../../blocks/state/state-page-skeleton/state-page-skeleton.vue'
import ResourcePage from '../../../../blocks/state/state-page-skeleton/variants/resource-page.vue'
import SessionList from '../../../../blocks/state/state-page-skeleton/variants/session.vue'
import SessionHome from '../../../../blocks/state/state-page-skeleton/variants/session-home.vue'
import { announced, clearAnnouncer } from '../../announcer'
import { expectNoA11yViolations } from '../../axe'

const ownLiveRegions = (container: Element) =>
  container.querySelectorAll('[aria-live], [role="status"], [role="alert"], [role="log"]')

describe('state/state-page-skeleton', () => {
  beforeEach(clearAnnouncer)

  it('Overview: a busy skeleton that announces its label through the page announcer', () => {
    const view = render(PageSkeleton)
    const root = view.container.querySelector('[data-block="state/state-page-skeleton"]')
    expect(root).toHaveAttribute('aria-busy', 'true')
    expect(root?.textContent).toContain('Loading the overview.')
    expect(ownLiveRegions(view.container)).toHaveLength(0)
    expect(announced()).toBe('Loading the overview.')
  })

  it('SessionHome: the Overview wire inside the shell announces the session message once', async () => {
    const view = render(SessionHome)
    expect(ownLiveRegions(view.container)).toHaveLength(0)
    expect(announced()).toBe('Session expired. Signing you out.')
    expect(view.container.textContent).toContain('Session expired. Signing you out.')
    expect(view.container.textContent).not.toContain('Loading the overview.')
    await expectNoA11yViolations(view.container as HTMLElement)
  })

  it('Session: a variant announces through the page announcer, with no region of its own', () => {
    const view = render(SessionList)
    expect(ownLiveRegions(view.container)).toHaveLength(0)
    expect(announced()).toBe('Session expired. Signing you out.')
  })

  it('Overview: rewords its status through labels, and announces a new label', async () => {
    const view = render(PageSkeleton, {
      props: { labels: { loadingOverview: 'Carregando a visão geral.' } }
    })
    expect(view.container.textContent).toContain('Carregando a visão geral.')
    expect(announced()).toBe('Carregando a visão geral.')
    await view.rerender({ label: 'Loading Home.' })
    await nextTick()
    expect(view.container.textContent).toContain('Loading Home.')
    expect(announced()).toBe('Loading Home.')
  })

  it('ResourcePage: one busy region over tab bands and a card of rows, announced once', async () => {
    const view = render(ResourcePage)
    const root = view.container.querySelector('[data-block="state/state-page-skeleton"]')
    expect(root).toHaveAttribute('aria-busy', 'true')
    expect(root?.textContent).toContain('Loading resource.')
    expect(ownLiveRegions(view.container)).toHaveLength(0)
    expect(announced()).toBe('Loading resource.')
    await expectNoA11yViolations(view.container as HTMLElement)
  })
})
