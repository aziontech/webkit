import { cleanup, fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'

import DetailSource from '../../../../blocks/detail/detail-source/detail-source.vue'
import Diff from '../../../../blocks/detail/detail-source/variants/diff.vue'
import Readonly from '../../../../blocks/detail/detail-source/variants/readonly.vue'
import { expectNoA11yViolations } from '../../axe'

afterEach(() => cleanup())

const files = [
  { path: 'src/index.js', code: 'export default 2\n', original: 'export default 1\n' },
  { path: 'src/router.js', code: 'export const route = () => null\n' },
  { path: 'README.md', code: '# acme-store\n', original: '' }
]

describe('detail/detail-source block', () => {
  it('reads the sample with Copy and Edit, and no way to changes it does not have', async () => {
    const view = render(DetailSource)
    expect(view.getByRole('heading', { level: 1 }).textContent).toContain('source')
    expect(view.getByRole('button', { name: 'Edit' })).toBeInTheDocument()
    expect(view.getByRole('button', { name: 'Copy file contents' })).toBeInTheDocument()
    expect(view.queryByRole('button', { name: 'View changes' })).toBeNull()
    await expectNoA11yViolations(view.container)
  })

  it('renders the files it is given and switches between the files and the changes', async () => {
    const view = render(DetailSource, { props: { files, name: 'acme-store' } })
    expect(view.getByRole('heading', { level: 2 }).textContent).toContain('acme-store')
    await fireEvent.click(view.getByRole('button', { name: 'View changes' }))
    await waitFor(() =>
      expect(view.getByRole('heading', { level: 2 }).textContent).toContain('Changed files')
    )
    expect(view.emitted('update:view')?.at(-1)).toEqual(['diff'])
    expect(view.queryByRole('button', { name: 'Edit' })).toBeNull()
    expect(view.container.textContent).not.toContain('router.js')
    await fireEvent.click(view.getByRole('button', { name: 'View files' }))
    await waitFor(() => expect(view.container.textContent).toContain('router.js'))
    expect(view.emitted('update:view')?.at(-1)).toEqual(['read'])
  })

  it('drops Edit when readonly and falls back from the edit view to read', async () => {
    const view = render(DetailSource, { props: { files, readonly: true, view: 'edit' } })
    await waitFor(() => expect(view.emitted('update:view')?.at(-1)).toEqual(['read']))
    expect(view.queryByRole('button', { name: 'Edit' })).toBeNull()
    expect(view.queryByRole('button', { name: 'Save changes' })).toBeNull()
    expect(view.getByRole('button', { name: 'Copy file contents' })).toBeInTheDocument()
    expect(view.getByRole('button', { name: 'View changes' })).toBeInTheDocument()
    view.unmount()
    const variant = render(Readonly)
    expect(variant.queryByRole('button', { name: 'Edit' })).toBeNull()
    expect(variant.getByRole('button', { name: 'View changes' })).toBeInTheDocument()
  })

  it('opens the diff variant on the changed files with the layout toggle', () => {
    const view = render(Diff)
    expect(view.getByRole('heading', { level: 2 }).textContent).toContain('Changed files')
    expect(view.getByRole('radiogroup', { name: 'Diff layout' })).toBeInTheDocument()
    expect(view.getByRole('button', { name: 'View files' })).toBeInTheDocument()
  })

  it('shows the tree failure with Try again and emits retry', async () => {
    const view = render(DetailSource, { props: { error: 'The files could not load.' } })
    expect(view.container.textContent).toContain('The files could not load.')
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted('retry')).toHaveLength(1)
  })
})
