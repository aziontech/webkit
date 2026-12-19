import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'

import {
  type AzionApplication,
  toResourceDetailResource
} from '../../../../blocks/detail/detail-resource/azion-application'
import DetailResource from '../../../../blocks/detail/detail-resource/detail-resource.vue'

afterEach(() => cleanup())

const application: AzionApplication = {
  id: 1774,
  name: 'acme-store',
  last_editor: 'jane.doe@example.com',
  last_modified: '2026-11-20T14:30:00Z'
}

describe('detail/detail-resource azion-application adapter', () => {
  it('keeps the name and the last change, and marks every fact API v6 does not supply', () => {
    const resource = toResourceDetailResource(application)
    expect(resource.name).toBe('acme-store')
    expect(resource.modifiedAt).toBe('2026-11-20T14:30:00Z')
    expect(resource.modifiedBy).toBe('jane.doe@example.com')
    expect(resource.unavailable).toEqual([
      'deployment',
      'domains',
      'status',
      'created',
      'framework'
    ])
    expect([resource.domain, resource.deploymentId, resource.framework]).toEqual(['', '', ''])
  })
})

describe('detail/detail-resource with an API v6 application', () => {
  it('says Not available instead of None or Not deployed, shows Last modified and hides Framework', () => {
    const view = render(DetailResource, {
      props: { resource: toResourceDetailResource(application) }
    })
    const text = view.container.textContent ?? ''
    expect(text).toContain('Address not available')
    expect(text).not.toContain('Not deployed')
    expect(text).not.toContain('None')
    expect(text.match(/Not available/g)?.length).toBe(3)
    expect(text).toContain('Last modified')
    expect(text).toContain('by jane.doe@example.com')
    expect(text).not.toContain('Created')
    expect(text).not.toContain('Framework')
    expect(view.queryByRole('link', { name: /Visit/ })).toBeNull()
  })
})
