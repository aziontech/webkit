import '../../reflow.css'

import { cleanup, fireEvent, render } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import type { Component } from 'vue'

import StateErrorPage from '../../../../blocks/state/state-error-page/state-error-page.vue'
import Forbidden from '../../../../blocks/state/state-error-page/variants/forbidden.vue'
import Maintenance from '../../../../blocks/state/state-error-page/variants/maintenance.vue'
import RateLimited from '../../../../blocks/state/state-error-page/variants/rate-limited.vue'
import ResourceNotFound from '../../../../blocks/state/state-error-page/variants/resource-not-found.vue'
import ServerError from '../../../../blocks/state/state-error-page/variants/server-error.vue'
import SessionExpired from '../../../../blocks/state/state-error-page/variants/session-expired.vue'
import { expectNoA11yViolations } from '../../axe'

const STATES: Array<[string, Component, string, string]> = [
  ['SessionExpired', SessionExpired, '401', 'SESSION_EXPIRED'],
  ['Forbidden', Forbidden, '403', 'FORBIDDEN'],
  ['RateLimited', RateLimited, '429', 'RATE_LIMITED'],
  ['ServerError', ServerError, '500', 'INTERNAL_ERROR'],
  ['Maintenance', Maintenance, '503', 'MAINTENANCE'],
  ['ResourceNotFound', ResourceNotFound, '404', 'RESOURCE_NOT_FOUND']
]

afterEach(async () => {
  cleanup()
  await page.viewport(1280, 900)
})

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
describe('state/state-error-page', () => {
  it.each(STATES)(
    '%s shows the status code, at most two buttons and the reference line',
    async (_, state, code, errorCode) => {
      const view = render(state)
      expect(view.getByTestId('status-code__code').textContent).toBe(code)
      expect(view.getByRole('heading', { level: 1 }).textContent).toBe(`Error ${code}`)
      const actions = view.getByTestId('empty-state__actions')
      const buttons = actions.querySelectorAll('[data-testid="button"]')
      expect(buttons.length).toBeGreaterThan(0)
      expect(buttons.length).toBeLessThanOrEqual(2)
      expect(view.getByText(errorCode)).toBeTruthy()
      expect(view.getByText('req_7f3c91ab')).toBeTruthy()
      expect(view.getByRole('button', { name: 'Copy the request ID' })).toBeTruthy()
      await expectNoA11yViolations(view.container)
    }
  )

  it('shows no reference, time or Docs it is not given', () => {
    const view = render(StateErrorPage)
    expect(view.getByTestId('status-code__code').textContent).toBe('404')
    expect(view.getByText('NOT_FOUND')).toBeTruthy()
    expect(view.queryByRole('button', { name: 'Copy the request ID' })).toBeNull()
    expect(view.queryByTestId('state-error-page__separator')).toBeNull()
    expect(view.queryByRole('link', { name: /Docs/ })).toBeNull()
    expect(view.container.querySelector('time')).toBeNull()
  })

  it('renders the copy and links it is given and emits home', async () => {
    const view = render(StateErrorPage, {
      props: {
        title: 'Domain not found',
        description: 'No domain with this name exists in the account.',
        homeHref: '/domains',
        docsHref: 'https://example.com/docs/domains',
        requestId: 'req_1234'
      }
    })
    expect(view.getByText('Domain not found')).toBeTruthy()
    expect(view.getByText('No domain with this name exists in the account.')).toBeTruthy()
    expect(view.queryByText('Page not found')).toBeNull()
    expect(view.getByText('req_1234')).toBeTruthy()
    const home = view.getByRole('link', { name: 'Go to home' })
    expect(home.getAttribute('href')).toBe('/domains')
    expect(view.getByRole('link', { name: /Docs/ }).getAttribute('href')).toBe(
      'https://example.com/docs/domains'
    )
    home.addEventListener('click', (event) => event.preventDefault())
    await fireEvent.click(home)
    expect(view.emitted<unknown[]>('home')?.[0][0]).toBeInstanceOf(MouseEvent)
  })

  it.each([320, 390])(
    'stacks the Code and ID pairs at %ipx and keeps a UUID request ID whole',
    async (width) => {
      await page.viewport(width, 900)
      await vi.waitFor(() => expect(window.innerWidth).toBe(width))
      await frame()
      const requestId = '3f2b9c1e-7d4a-4e8b-9a61-0c5d2e7f8b14'
      const view = render(StateErrorPage, { props: { requestId } })
      expect(view.queryByTestId('state-error-page__separator')).toBeNull()
      const [code, id] = [...view.getByTestId('state-error-page__reference').children]
      const value = view.getByText(requestId)
      expect(value.getClientRects()).toHaveLength(1)
      expect(id!.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        code!.getBoundingClientRect().bottom - 1
      )
    }
  )

  it('rewords its page and actions through labels', () => {
    const view = render(StateErrorPage, {
      props: { labels: { goHome: 'Ir para o início', title: 'Página não encontrada' } }
    })
    expect(view.getByRole('link', { name: /Ir para o início/ })).toBeTruthy()
    expect(view.container.textContent).toContain('Página não encontrada')
    expect(view.getByRole('heading', { name: 'Error 404' })).toBeTruthy()
  })
})
