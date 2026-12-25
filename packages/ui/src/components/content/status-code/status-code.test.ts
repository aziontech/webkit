import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'

import ClientError from '../../../../examples/status-code/client-error.vue'
import Default from '../../../../examples/status-code/default.vue'
import Empty from '../../../../examples/status-code/empty.vue'
import Informational from '../../../../examples/status-code/informational.vue'
import Invalid from '../../../../examples/status-code/invalid.vue'
import Redirect from '../../../../examples/status-code/redirect.vue'
import RequestLog from '../../../../examples/status-code/request-log.vue'
import ServerError from '../../../../examples/status-code/server-error.vue'
import Sizes from '../../../../examples/status-code/sizes.vue'
import WithoutMethod from '../../../../examples/status-code/without-method.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import StatusCode from './status-code.vue'

describe('StatusCode', () => {
  it('renders the fallback data-testid with a dash and the invalid class when empty', () => {
    const { getByTestId, queryByTestId } = render(StatusCode)

    const root = getByTestId('status-code')
    expect(root).toHaveAttribute('data-status-class', 'invalid')
    expect(root).toHaveAttribute('data-severity', 'neutral')
    expect(root).toHaveAttribute('data-size', 'medium')
    expect(getByTestId('status-code__code')).toMatchTextContent('—')
    expect(queryByTestId('status-code__method')).toBeNull()
  })

  it('lets a consumer data-testid win and derives the part ids from it', () => {
    const { getByTestId, queryByTestId } = render(StatusCode, {
      props: { code: 200, method: 'get' },
      attrs: { 'data-testid': 'request-status' }
    })

    expect(getByTestId('request-status')).toBeInTheDocument()
    expect(getByTestId('request-status__method')).toMatchTextContent('GET')
    expect(getByTestId('request-status__code')).toMatchTextContent('200')
    expect(queryByTestId('status-code')).toBeNull()
  })

  it.each([
    [101, 'informational', 'neutral'],
    [200, 'success', 'neutral'],
    ['204', 'success', 'neutral'],
    [304, 'redirect', 'neutral'],
    [404, 'client-error', 'warning'],
    ['429', 'client-error', 'warning'],
    [503, 'server-error', 'danger'],
    [42, 'invalid', 'neutral'],
    [600, 'invalid', 'neutral'],
    ['ok', 'invalid', 'neutral']
  ] as const)('maps %s to the %s class and the %s severity', (code, statusClass, severity) => {
    const { getByTestId } = render(StatusCode, { props: { code } })

    const root = getByTestId('status-code')
    expect(root).toHaveAttribute('data-status-class', statusClass)
    expect(root).toHaveAttribute('data-severity', severity)
    expect(getByTestId('status-code__code')).toMatchTextContent(String(code))
  })

  it('marks only an invalid code as invalid', () => {
    const valid = render(StatusCode, { props: { code: 404 } })
    expect(valid.getByTestId('status-code__code')).not.toHaveAttribute('data-invalid')
    valid.unmount()

    const invalid = render(StatusCode, { props: { code: 'n/a' } })
    expect(invalid.getByTestId('status-code__code')).toHaveAttribute('data-invalid')
  })

  it.each(['small', 'medium'] as const)('forwards size %s to the tag', (size) => {
    const { getByTestId } = render(StatusCode, { props: { code: 200, size } })

    expect(getByTestId('status-code')).toHaveAttribute('data-size', size)
  })

  it('reads as method then code, isolated left to right', () => {
    const { getByTestId } = render(StatusCode, { props: { code: 503, method: ' post ' } })

    const root = getByTestId('status-code')
    expect(root).toHaveAttribute('dir', 'ltr')
    expect(root).toMatchTextContent(/^POST\s*503$/)
  })

  it('renders 1,000 codes in one list', () => {
    const codes = Array.from({ length: 1000 }, (_, i) => [200, 301, 404, 503][i % 4])
    const List = defineComponent({
      setup: () => () =>
        h(
          'div',
          codes.map((code, i) => h(StatusCode, { key: i, code, method: 'GET' }))
        )
    })
    const started = performance.now()
    const { getAllByTestId } = render(List)
    const elapsed = performance.now() - started

    expect(getAllByTestId('status-code')).toHaveLength(1000)
    expect(elapsed).toBeLessThan(2000)
  })

  it('has no axe violations in the examples', async () => {
    const { container } = render(Default)
    await expectNoA11yViolations(container)
    const log = render(RequestLog)
    await expectNoA11yViolations(log.container)
  })

  it.each([
    ['Default', Default, 'success', 'neutral'],
    ['Informational', Informational, 'informational', 'neutral'],
    ['Redirect', Redirect, 'redirect', 'neutral'],
    ['ClientError', ClientError, 'client-error', 'warning'],
    ['ServerError', ServerError, 'server-error', 'danger'],
    ['Invalid', Invalid, 'invalid', 'neutral'],
    ['Empty', Empty, 'invalid', 'neutral']
  ])(
    'renders the %s example in the %s class with the %s severity',
    async (_, example, statusClass, severity) => {
      const { getAllByTestId, container } = render(example)
      const codes = getAllByTestId('status-code')
      expect(codes).toHaveLength(1)
      expect(codes[0]).toHaveAttribute('data-status-class', statusClass)
      expect(codes[0]).toHaveAttribute('data-severity', severity)
      await expectNoA11yViolations(container)
    }
  )

  it('shows a method in the status examples and only a muted value in the Invalid one', () => {
    for (const example of [Default, Informational, Redirect, ClientError, ServerError]) {
      const { getByTestId, unmount } = render(example)
      expect(getByTestId('status-code__method')).toBeInTheDocument()
      unmount()
    }
    const invalid = render(Invalid)
    expect(invalid.getByTestId('status-code__code')).toHaveAttribute('data-invalid')
    expect(invalid.getByTestId('status-code__code')).toMatchTextContent('n/a')
  })

  it('shows a dash in the Empty example', () => {
    const { getByTestId } = render(Empty)
    expect(getByTestId('status-code__code')).toMatchTextContent('—')
  })

  it('shows the code alone in the WithoutMethod example', () => {
    const { getByTestId, queryByTestId } = render(WithoutMethod)
    expect(getByTestId('status-code__code')).toMatchTextContent('201')
    expect(queryByTestId('status-code__method')).toBeNull()
  })

  it('renders the whole scale, small then medium, on one request in the Sizes example', () => {
    const codes = render(Sizes).getAllByTestId('status-code')
    expect(codes.map((code) => code.dataset.size)).toEqual(['small', 'medium'])
  })
})
