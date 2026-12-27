# Starter test

The template for step 7 of [`component-scaffold`](../SKILL.md). It is a floor, never the full test: the author expands it per [`contributing/rules/testing.md`](../../../rules/testing.md). The test file itself carries no comments beyond the two placeholders, which you replace with the required props.

```ts
// packages/ui/src/components/<category>/<name>/<name>.test.ts
import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import { expectNoA11yViolations } from '../../../test/axe'
import <PascalName> from './<name>.vue'

describe('<PascalName>', () => {
  it('renders and exposes the fallback data-testid', () => {
    const { getByTestId } = render(<PascalName>, { props: { /* required spec props */ } })
    expect(getByTestId('<name>')).toBeTruthy()
  })

  it('lets a consumer override data-testid', () => {
    const { getByTestId } = render(<PascalName>, {
      props: { /* required spec props */ },
      attrs: { 'data-testid': 'custom-testid' }
    })
    expect(getByTestId('custom-testid')).toBeTruthy()
  })

  it('has no axe violations on the default render', async () => {
    const { container } = render(<PascalName>, { props: { /* required spec props */ } })
    await expectNoA11yViolations(container)
  })
})
```
