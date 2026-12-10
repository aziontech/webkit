import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'

import {
  type AzionVersionStates,
  toVersionDetailState,
  toVersionDetailVersions
} from '../../../../blocks/detail/detail-version/azion-version'
import DetailVersion from '../../../../blocks/detail/detail-version/detail-version.vue'

afterEach(() => cleanup())

const states: AzionVersionStates = { editable: ['open'], built: ['built', 'archived'] }

describe('detail/detail-version azion-version adapter', () => {
  it('reads an editable state as draft, the version the environment serves as deployed, other built ones as ready', () => {
    expect(toVersionDetailState({ id: 'A1', state: 'open' }, { states })).toBe('draft')
    expect(
      toVersionDetailState({ id: 'B1', state: 'built' }, { states, liveVersionId: 'B1' })
    ).toBe('deployed')
    expect(
      toVersionDetailState({ id: 'B0', state: 'archived' }, { states, liveVersionId: 'B1' })
    ).toBe('ready')
  })

  it('never calls a version deployed when the app cannot tell which one is live', () => {
    expect(toVersionDetailState({ id: 'B1', state: 'built' }, { states })).toBe('ready')
    expect(toVersionDetailState({ id: 'B1', state: 'built' }, { states, liveVersionId: '' })).toBe(
      'ready'
    )
  })

  it('reads a state it was not told about as unknown, never as an editable draft', () => {
    expect(toVersionDetailState({ id: 'C1', state: 'migrating' }, { states })).toBe('unknown')
  })

  it('keeps the details the app maps and adds the state', () => {
    const versions = toVersionDetailVersions(
      [
        { id: 'A1', state: 'open', label: 'Draft copy' },
        { id: 'B1', state: 'built', label: 'Launch' }
      ],
      (version) => ({
        id: version.id,
        name: version.id,
        comment: version.label,
        author: 'Jane Doe',
        createdAt: '2026-11-02T10:00:00Z'
      }),
      { states, liveVersionId: 'B1' }
    )
    expect(versions.map((version) => [version.id, version.state, version.comment])).toEqual([
      ['A1', 'draft', 'Draft copy'],
      ['B1', 'deployed', 'Launch']
    ])
  })
})

describe('detail/detail-version unknown state', () => {
  it('renders a version in an unknown state read-only, with a neutral tag and no deploy action', () => {
    const view = render(DetailVersion, {
      props: {
        versionId: 'C1',
        versions: [
          {
            id: 'C1',
            name: 'C1',
            state: 'unknown',
            comment: 'Imported',
            author: 'Jane Doe',
            createdAt: '2026-11-02T10:00:00Z'
          }
        ]
      }
    })
    const bar = view.getByTestId('version-detail-bar')
    expect(bar.textContent).toContain('Viewing a version in an unknown state')
    expect(bar.textContent).toContain('Read-only')
    expect(view.queryByRole('button', { name: 'Redeploy' })).toBeNull()
    expect(view.queryByRole('button', { name: /^Revert to/ })).toBeNull()
    expect(view.queryByRole('button', { name: 'Save and deploy' })).toBeNull()
    expect(view.container.textContent).toContain('Unknown state')
  })
})
