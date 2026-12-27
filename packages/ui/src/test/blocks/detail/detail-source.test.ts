import { cleanup, fireEvent, render, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { h } from 'vue'

import DetailSource from '../../../../blocks/detail/detail-source/detail-source.vue'
import Diff from '../../../../blocks/detail/detail-source/variants/diff.vue'
import Edit from '../../../../blocks/detail/detail-source/variants/edit.vue'
import Preview from '../../../../blocks/detail/detail-source/variants/preview.vue'
import Readonly from '../../../../blocks/detail/detail-source/variants/readonly.vue'
import ConfigProvider from '../../../components/layout/config-provider/config-provider.vue'
import { expectNoA11yViolations } from '../../axe'

afterEach(async () => {
  cleanup()
  await page.viewport(1280, 900)
})

const files = [
  { path: 'src/index.js', code: 'export default 2\n', original: 'export default 1\n' },
  { path: 'src/router.js', code: 'export const route = () => null\n' },
  { path: 'README.md', code: '# acme-store\n', original: '' }
]

describe('detail/detail-source block', () => {
  it('reads the sample with Copy and Edit, marks the block root and has no axe violations', async () => {
    const view = render(Preview)
    expect(view.container.querySelector('[data-block="detail/detail-source"]')).not.toBeNull()
    expect(view.getByRole('heading', { level: 1 }).textContent).toBe('acme-store source')
    expect(view.getByRole('button', { name: 'Edit' })).toBeInTheDocument()
    expect(view.getByRole('button', { name: 'Copy file contents' })).toBeInTheDocument()
    expect(view.queryByRole('button', { name: 'View changes' })).toBeNull()
    await expectNoA11yViolations(view.container)
  })

  it('shows the empty state and no sample when no files are given', async () => {
    const view = render(DetailSource)
    expect((await view.findAllByText('No files')).length).toBeGreaterThan(0)
    expect(view.container.textContent).toContain('No file open')
    expect(view.container.textContent).not.toContain('acme-store')
    expect(view.container.textContent).not.toContain('index.js')
  })

  it('says on a phone, where the files pane is closed, that the files failed and retries', async () => {
    await page.viewport(390, 844)
    const view = render(DetailSource, { props: { error: 'The API did not answer.' } })
    const state = await view.findByTestId('detail-source__no-files')
    await waitFor(() => expect(state.textContent).toContain('The API did not answer.'))
    await fireEvent.click(await within(state).findByRole('button', { name: 'Try again' }))
    expect(view.emitted('retry')).toHaveLength(1)
    await view.rerender({ error: '' })
    await waitFor(() => expect(state.textContent).toContain('This version has no source files.'))
    expect(view.container.textContent).not.toContain('Select a file')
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
    expect(view.container.textContent).toContain('Modified: 1 addition, 1 deletion')
    await fireEvent.click(view.getByRole('button', { name: 'View files' }))
    await waitFor(() => expect(view.container.textContent).toContain('router.js'))
    expect(view.emitted('update:view')?.at(-1)).toEqual(['read'])
  })

  it('names the file in the bar with its line count and size', () => {
    const view = render(DetailSource, { props: { files, selectedKey: 'src/router.js' } })
    expect(view.container.textContent).toContain('1 line, 32 B')
    expect(view.getByText('1 line, 32 B').tagName).toBe('BDI')
  })

  it('counts the lines each view numbers, the final newline only in the editor', async () => {
    const view = render(DetailSource, { props: { files, selectedKey: 'README.md' } })
    expect(view.container.textContent).toContain('1 line, 13 B')
    await fireEvent.click(view.getByRole('button', { name: 'Edit' }))
    await waitFor(() => expect(view.container.textContent).toContain('2 lines, 13 B'))
    await fireEvent.click(view.getByRole('button', { name: 'Cancel' }))
    await fireEvent.click(await view.findByRole('button', { name: 'View changes' }))
    await waitFor(() =>
      expect(view.container.textContent).toContain('Added: 1 addition, 0 deletions')
    )
  })

  it('opens a folder from its crumb as a list and goes back up', async () => {
    const view = render(DetailSource, { props: { files, name: 'acme-store' } })
    await fireEvent.click(view.getByRole('link', { name: 'src' }))
    const table = await view.findByRole('table', { name: 'src' })
    expect(table.textContent).toContain('index.js')
    expect(table.textContent).toContain('router.js')
    expect(view.container.textContent).toContain('2 files')
    await fireEvent.click(view.getByText('..'))
    await waitFor(() => expect(view.getByRole('table', { name: 'acme-store' })).toBeInTheDocument())
  })

  it('filters the tree from Go to file and says when nothing matches', async () => {
    const view = render(DetailSource, { props: { files } })
    const search = view.getByRole('textbox', { name: 'Go to file' })
    await fireEvent.update(search, 'zzz')
    await waitFor(() => expect(view.container.textContent).toContain('No files match "zzz".'))
  })

  it('drops Edit when readonly and falls back from the edit view to read', async () => {
    const view = render(DetailSource, { props: { files, readonly: true, view: 'edit' } })
    await waitFor(() => expect(view.emitted('update:view')?.at(-1)).toEqual(['read']))
    expect(view.queryByRole('button', { name: 'Edit' })).toBeNull()
    expect(view.queryByRole('button', { name: 'Save changes' })).toBeNull()
    expect(view.getByRole('button', { name: 'View changes' })).toBeInTheDocument()
    view.unmount()
    const variant = render(Readonly)
    expect(variant.queryByRole('button', { name: 'Edit' })).toBeNull()
    expect(variant.getByRole('button', { name: 'View changes' })).toBeInTheDocument()
  })

  it('edits with Save changes held until a file differs, and Cancel goes back to read', async () => {
    const variant = render(Edit)
    const saveButton = variant.getByRole('button', { name: 'Save changes' })
    expect(
      saveButton.getAttribute('aria-disabled') ?? saveButton.getAttribute('disabled')
    ).not.toBeNull()
    expect(saveButton.getAttribute('title')).toBe('No changes to save')
    variant.unmount()
    const view = render(DetailSource, { props: { files, view: 'edit' } })
    await fireEvent.click(view.getByRole('button', { name: 'Cancel' }))
    expect(view.emitted('update:view')?.at(-1)).toEqual(['read'])
    expect(view.emitted('save')).toBeUndefined()
  })

  it('opens the diff variant on the changed files with the layout toggle', () => {
    const view = render(Diff)
    expect(view.getByRole('heading', { level: 2 }).textContent).toContain('Changed files')
    expect(view.getByRole('radiogroup', { name: 'Diff layout' })).toBeInTheDocument()
    expect(view.getByRole('button', { name: 'View files' })).toBeInTheDocument()
  })

  it('draws the loading body while the files load', () => {
    const view = render(DetailSource, { props: { loading: true } })
    expect(view.getByRole('status', { name: 'Loading the file' })).toBeInTheDocument()
  })

  it('shows the tree failure with its retry and emits retry', async () => {
    const view = render(DetailSource, { props: { error: 'The files could not load.' } })
    await view.findByText('The files could not load.')
    await fireEvent.click(await view.findByRole('button', { name: 'Try again' }))
    expect(view.emitted('retry')).toHaveLength(1)
  })

  it('writes the file size in the locale of the app', () => {
    const big = [{ path: 'big.js', code: 'a'.repeat(1536) }]
    const view = render(() =>
      h(ConfigProvider, { locale: 'pt-BR' }, () => h(DetailSource, { files: big }))
    )
    expect(view.container.textContent).toMatch(/1,5\skB/)
  })

  it('replaces any string through labels, down to the parts', () => {
    const view = render(DetailSource, {
      props: {
        files,
        name: 'acme-store',
        labels: {
          heading: (name: string) => `Código de ${name}`,
          edit: 'Editar',
          goToFile: 'Ir para arquivo',
          lines: (total: number) => `${total} linhas`
        }
      }
    })
    expect(view.getByRole('heading', { level: 1 }).textContent).toBe('Código de acme-store')
    expect(view.getByRole('button', { name: 'Editar' })).toBeInTheDocument()
    expect(view.getByRole('textbox', { name: 'Ir para arquivo' })).toBeInTheDocument()
    expect(view.container.textContent).toContain('1 linhas')
  })
})
