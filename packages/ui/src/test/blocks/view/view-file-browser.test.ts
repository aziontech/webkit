import { fireEvent, render, screen, waitFor, within } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'

import {
  type AzionStorageObjectsResponse,
  toFileBrowserEntries
} from '../../../../blocks/view/view-file-browser/azion-storage'
import BucketList from '../../../../blocks/view/view-file-browser/parts/bucket-list.vue'
import MoveSelectionBar from '../../../../blocks/view/view-file-browser/parts/move-selection-bar.vue'
import {
  sampleBuckets,
  sampleDestinations,
  sampleFolders,
  sampleStorageName
} from '../../../../blocks/view/view-file-browser/sample'
import Buckets from '../../../../blocks/view/view-file-browser/variants/buckets.vue'
import EmptyFolder from '../../../../blocks/view/view-file-browser/variants/empty.vue'
import InsideAFolder from '../../../../blocks/view/view-file-browser/variants/inside-a-folder.vue'
import Preview from '../../../../blocks/view/view-file-browser/variants/preview.vue'
import ViewFileBrowser from '../../../../blocks/view/view-file-browser/view-file-browser.vue'
import { expectDeleteWaits } from '../../delete-waits'

const viewFileBrowserProps = {
  storageName: sampleStorageName,
  entries: sampleFolders[''],
  destinations: sampleDestinations
}

const readsLeftToRight = (el: Element, first: string, last: string): boolean => {
  const text = el.firstChild as Text
  const content = text.textContent ?? ''
  const box = (word: string) => {
    const range = document.createRange()
    const start = content.indexOf(word)
    range.setStart(text, start)
    range.setEnd(text, start + word.length)
    return range.getBoundingClientRect()
  }
  return box(first).left < box(last).left
}

const nameOf = (cell: Element | null) => {
  if (!cell) return ''
  const copy = cell.cloneNode(true) as Element
  copy
    .querySelectorAll('[data-slot="narrow-summary"], [data-testid="table-cell-link__description"]')
    .forEach((summary) => summary.remove())
  return copy.textContent?.trim() ?? ''
}

const firstCells = (root: Element) =>
  Array.from(root.querySelectorAll('tr'))
    .map((row) => nameOf(row.querySelector('[role=rowheader], td')))
    .filter(Boolean)

const fixture: AzionStorageObjectsResponse = {
  continuation_token: null,
  results: [
    { key: 'robots.txt', last_modified: '2026-10-01T08:00:00Z', size: 64 },
    { key: 'site/', last_modified: '2026-10-02T08:00:00Z', size: 0, is_folder: true },
    { key: 'site/index.html', last_modified: '2026-10-03T09:30:00Z', size: 6175 },
    { key: 'site/about.html', last_modified: '2026-10-04T10:15:00Z', size: 18_176 },
    { key: 'site/css/main.css', last_modified: '2026-10-05T11:00:00Z', size: 52_100 },
    { key: 'site/css/print.css', last_modified: '2026-10-05T11:00:00Z', size: 2_048 },
    { key: 'site/images', last_modified: '2026-10-06T12:00:00Z', size: 0, is_folder: true },
    { key: 'site/images/logo.svg', last_modified: '2026-10-06T12:05:00Z', size: 1_280 }
  ]
}

describe('view/view-file-browser azion-storage adapter', () => {
  it('keeps only the immediate children of the prefix', () => {
    const entries = toFileBrowserEntries(fixture, 'site/')
    expect(entries.map((entry) => entry.name).sort()).toEqual([
      'about.html',
      'css/',
      'images/',
      'index.html'
    ])
  })

  it('detects folders from is_folder and from a slash deeper in the key', () => {
    const root = toFileBrowserEntries(fixture)
    expect(root).toContainEqual({ name: 'site/', kind: 'folder' })
    expect(root.filter((entry) => entry.kind === 'folder')).toHaveLength(1)
    const site = toFileBrowserEntries(fixture.results, 'site/')
    expect(site.filter((entry) => entry.kind === 'folder').map((entry) => entry.name)).toEqual([
      'css/',
      'images/'
    ])
  })

  it('carries the bytes and the last modified time of each file', () => {
    const [about] = toFileBrowserEntries(fixture, 'site/').filter(
      (entry) => entry.name === 'about.html'
    )
    expect(about).toEqual({
      name: 'about.html',
      kind: 'file',
      bytes: 18_176,
      modifiedAt: '2026-10-04T10:15:00Z'
    })
    expect(toFileBrowserEntries(fixture, 'site/css/')).toEqual([
      { name: 'main.css', kind: 'file', bytes: 52_100, modifiedAt: '2026-10-05T11:00:00Z' },
      { name: 'print.css', kind: 'file', bytes: 2_048, modifiedAt: '2026-10-05T11:00:00Z' }
    ])
  })
})

describe('view/view-file-browser block', () => {
  it('renames its toolbar and columns through labels', () => {
    const view = render(ViewFileBrowser, {
      props: {
        ...viewFileBrowserProps,
        labels: {
          addToFiles: 'Adicionar arquivos',
          columnName: 'Nome',
          folderPath: 'Caminho da pasta',
          filterAriaLabel: 'Filtrar arquivos'
        }
      }
    })
    expect(view.container.textContent).toContain('Adicionar arquivos')
    expect(view.container.textContent).toContain('Nome')
    expect(view.getByRole('navigation', { name: 'Caminho da pasta' })).toBeTruthy()
    expect(view.getByRole('combobox', { name: 'Filtrar arquivos' })).toBeTruthy()
    expect(view.container.textContent).toContain('Last modified')
  })

  it('sorts Size on bytes and keeps the parent row and the folders first', async () => {
    const view = render(InsideAFolder)
    const head = Array.from(view.container.querySelectorAll('th')).find((th) =>
      th.textContent?.includes('Size')
    )
    await fireEvent.click(head!.querySelector('button')!)
    await waitFor(() => expect(firstCells(view.container as HTMLElement)[0]).toBe('..'))
    const cells = firstCells(view.container as HTMLElement)
    expect(cells.slice(1, 5)).toEqual(['assets/', 'css/', 'images/', 'js/'])
    const files = cells.slice(5)
    const ascending = ['project.json', 'favicon.svg', 'index.html', '404.html']
    expect([files.slice(0, 4), files.slice(-4).reverse()]).toContainEqual(ascending)
  })

  it('opens a folder from its name button and goes back up from the parent row', async () => {
    const view = render(ViewFileBrowser, { props: viewFileBrowserProps })
    await fireEvent.click(view.getByRole('button', { name: 'logs/' }))
    expect(view.emitted('update:path')?.at(-1)).toEqual(['logs/'])
    await view.rerender({ entries: sampleFolders['logs/'] })
    await waitFor(() => expect(firstCells(view.container as HTMLElement)).toContain('access.log'))
    await fireEvent.click(view.getByRole('button', { name: '..' }))
    await view.rerender({ entries: sampleFolders[''] })
    await waitFor(() => expect(firstCells(view.container as HTMLElement)).toContain('robots.txt'))
  })

  it('clears the filter when a folder opens, so its files show', async () => {
    const view = render(ViewFileBrowser, {
      props: { ...viewFileBrowserProps, defaultSearch: 'logs' }
    })
    await waitFor(() => expect(firstCells(view.container as HTMLElement)).toEqual(['logs/']))
    expect(view.container.querySelector('[data-testid$="__token"]')).not.toBeNull()
    await fireEvent.click(view.getByRole('button', { name: 'logs/' }))
    await view.rerender({ entries: sampleFolders['logs/'] })
    await waitFor(() =>
      expect(firstCells(view.container as HTMLElement)).toEqual(['..', 'access.log', 'error.log'])
    )
    expect(view.container.querySelector('[data-testid$="__token"]')).toBeNull()
  })

  it('drops a deleted file from the selection and its bar', async () => {
    const view = render(ViewFileBrowser, {
      props: {
        entries: [
          { name: 'index.html', kind: 'file', bytes: 10 },
          { name: '404.html', kind: 'file', bytes: 10 }
        ],
        selectedKeys: ['index.html'],
        movable: true
      }
    })
    expect(view.getByTestId('selection-bar').textContent).toContain('1 selected')
    await fireEvent.click(view.getByRole('button', { name: 'Actions for index.html' }))
    await fireEvent.click(await view.findByRole('menuitem', { name: 'Delete' }))
    const dialog = await view.findByRole('alertdialog')
    await fireEvent.update(within(dialog).getByRole('textbox'), 'index.html')
    const confirm = within(dialog).getByRole('button', { name: 'Delete file' })
    await waitFor(() => expect(confirm.hasAttribute('disabled')).toBe(false))
    await fireEvent.click(confirm)
    expect(view.getByTestId('selection-bar').textContent).toContain('1 selected')
    await view.rerender({ entries: [{ name: '404.html', kind: 'file', bytes: 10 }] })
    expect(view.emitted('update:selectedKeys')?.at(-1)).toEqual([[]])
    await waitFor(() => expect(view.queryByTestId('selection-bar')).toBeNull())
  })

  it('keeps the row until the server confirms the delete, and shows why it was refused', async () => {
    const entries = [
      { name: 'index.html', kind: 'file' as const },
      { name: '404.html', kind: 'file' as const }
    ]
    const view = render(ViewFileBrowser, { props: { entries } })
    await expectDeleteWaits({
      view,
      ask: async () => {
        await fireEvent.click(view.getByRole('button', { name: 'Actions for index.html' }))
        await fireEvent.click(await view.findByRole('menuitem', { name: 'Delete' }))
      },
      confirm: 'Delete file',
      phrase: 'index.html',
      listed: () => firstCells(view.container as HTMLElement).includes('index.html'),
      removed: { entries: entries.slice(1) }
    })
  })

  it('counts only the selected files still listed after a refresh', async () => {
    const entries = [
      { name: 'index.html', kind: 'file' as const },
      { name: '404.html', kind: 'file' as const }
    ]
    const view = render(ViewFileBrowser, {
      props: { entries, selectedKeys: ['index.html', '404.html'], movable: true }
    })
    expect(view.getByTestId('selection-bar').textContent).toContain('2 selected')
    await view.rerender({ entries: entries.slice(1) })
    expect(view.getByTestId('selection-bar').textContent).toContain('1 selected')
    await view.rerender({ entries: [{ name: 'robots.txt', kind: 'file' }] })
    expect(view.queryByTestId('selection-bar')).toBeNull()
  })

  it('tells a filter miss apart from an empty folder and clears it', async () => {
    const view = render(ViewFileBrowser, { props: viewFileBrowserProps })
    await userEvent.type(view.getByRole('combobox', { name: 'Filter files' }), 'kubernetes{Enter}')
    await waitFor(() => expect(view.getByText('No matching files')).toBeTruthy())
    expect(view.queryByText('This folder is empty')).toBeNull()
    expect(view.queryByTestId('data-table-pagination')).toBeNull()
    await fireEvent.click(view.getByRole('button', { name: 'Clear filters' }))
    await waitFor(() => expect(firstCells(view.container as HTMLElement)).toContain('robots.txt'))
    expect(view.getByTestId('data-table-pagination')).toBeTruthy()
  })

  it('renders the entries an Azion listing gives it instead of the sample', async () => {
    const view = render(ViewFileBrowser, {
      props: {
        storageName: 'acme-site',
        path: 'site/',
        entries: toFileBrowserEntries(fixture, 'site/')
      }
    })
    expect(view.getByRole('heading', { level: 1 }).textContent?.trim()).toBe('acme-site')
    await waitFor(() =>
      expect(firstCells(view.container)).toEqual([
        '..',
        'css/',
        'images/',
        'about.html',
        'index.html'
      ])
    )
    expect(view.getAllByText('17.8 kB').length).toBeGreaterThan(0)
    expect(view.queryByText('robots.txt')).toBeNull()
    expect(view.queryByText('favicon.svg')).toBeNull()
  })

  it('opens a folder by updating the path the parent owns and emitting open', async () => {
    const entries = toFileBrowserEntries(fixture, 'site/')
    const view = render(ViewFileBrowser, { props: { path: 'site/', entries } })
    await fireEvent.click(view.getByRole('button', { name: 'css/' }))
    expect(view.emitted('update:path')?.at(-1)).toEqual(['site/css/'])
    const [event, entry] = view.emitted('open')!.at(-1) as [Event, unknown]
    expect(event).toBeInstanceOf(Event)
    expect(entry).toEqual({ name: 'css/', kind: 'folder' })
  })

  it('shows the empty folder state for an empty listing and emits refresh', async () => {
    const view = render(ViewFileBrowser, { props: { storageName: 'acme-site', entries: [] } })
    await waitFor(() => expect(view.getByText('This folder is empty')).toBeTruthy())
    expect(view.queryByText('robots.txt')).toBeNull()
    await fireEvent.click(view.getByRole('button', { name: 'Refresh' }))
    expect(view.emitted('refresh')).toHaveLength(1)
  })

  it('shows the empty state in an empty nested folder, with no parent row counted (Empty)', async () => {
    const view = render(EmptyFolder)
    await waitFor(() => expect(view.getByText('This folder is empty')).toBeTruthy())
    expect(firstCells(view.container as HTMLElement)).not.toContain('..')
    expect(view.queryByText(/Showing 1 to 1 of 1/)).toBeNull()
  })

  it('keeps names, sizes and times reading left to right in a right-to-left page', async () => {
    document.documentElement.dir = 'rtl'
    try {
      const view = render(ViewFileBrowser, { props: viewFileBrowserProps })
      const size = await waitFor(() => view.getAllByText('64 B')[0]!)
      expect(readsLeftToRight(size, '64', 'B')).toBe(true)
      expect(size.getAttribute('data-slot')).toBe('file-size')
      expect(size.getAttribute('value')).toBe('64')
      const time = view.container.querySelector('time')!
      expect(time.getAttribute('dir')).toBe('auto')
      const folder = view.getAllByRole('button').find((b) => b.textContent?.trim().endsWith('/'))!
      expect(getComputedStyle(folder.querySelector('[dir]')!).direction).toBe('ltr')
    } finally {
      document.documentElement.removeAttribute('dir')
    }
  })

  it('shows the error message with Try again in place of the table', async () => {
    const view = render(ViewFileBrowser, {
      props: { error: 'Could not load the files in this folder. Check your connection and retry.' }
    })
    expect(view.getByText(/Could not load the files in this folder/)).toBeTruthy()
    expect(view.container.querySelector('tr')).toBeNull()
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted('retry')).toHaveLength(1)
  })

  it('emits move with the selected files and the destination from the Move dialog', async () => {
    const view = render(ViewFileBrowser, {
      props: {
        ...viewFileBrowserProps,
        path: '20260622162046/',
        entries: sampleFolders['20260622162046/'],
        selectedKeys: ['index.html', '404.html'],
        movable: true,
        defaultMoveOpen: true
      }
    })
    await fireEvent.click(await screen.findByRole('button', { name: 'Move 2 files' }))
    const [event, payload] = view.emitted('move')!.at(-1) as [
      Event,
      { entries: { name: string }[]; destination: string }
    ]
    expect(event).toBeInstanceOf(Event)
    expect(payload.destination).toBe('')
    expect(payload.entries.map((entry) => entry.name)).toEqual(['index.html', '404.html'])
  })

  it('opens Move with focus on the files, not on the folder field, so its list stays shut', async () => {
    render(ViewFileBrowser, {
      props: {
        ...viewFileBrowserProps,
        path: '20260622162046/',
        entries: sampleFolders['20260622162046/'],
        selectedKeys: ['index.html', '404.html'],
        movable: true,
        defaultMoveOpen: true
      }
    })
    const files = await screen.findByRole('list', { name: 'Files to move' })
    await waitFor(() => expect(document.activeElement).toBe(files))
    const field = files.closest<HTMLElement>('[role="dialog"]')!.querySelector('[role="combobox"]')!
    expect(field.getAttribute('aria-expanded')).not.toBe('true')
  })
})

describe('view/view-file-browser selection bar (A8-B04-9)', () => {
  it('says why Move is unavailable when the selection holds no file', () => {
    const view = render(MoveSelectionBar, { props: { count: 2, movable: false } })
    const move = view.getByRole('button', { name: /Move/ })
    expect(move.getAttribute('aria-disabled')).toBe('true')
    expect(move.getAttribute('title')).toBe("Folders can't be moved. Select one or more files.")
  })
})

describe('view/view-file-browser bucket list (decision 21)', () => {
  const bucketNames = () =>
    Array.from(document.body.querySelectorAll('tbody tr')).map((row) =>
      nameOf(row.querySelector('[role=rowheader], td'))
    )

  const openDelete = async (name: string) => {
    const actions = await waitFor(() => {
      const button = document.body.querySelector<HTMLElement>(
        `button[aria-label="Actions for ${name}"]`
      )
      expect(button).not.toBeNull()
      return button!
    })
    await fireEvent.click(actions)
    const item = await waitFor(() => {
      const el = Array.from(document.body.querySelectorAll<HTMLElement>('[role=menuitem]')).find(
        (node) => node.textContent?.trim() === 'Delete'
      )
      expect(el).toBeTruthy()
      return el!
    })
    await fireEvent.click(item)
    const dialog = await waitFor(() => {
      const el = document.body.querySelector<HTMLElement>('[role=alertdialog]')
      expect(el).not.toBeNull()
      return el!
    })
    await fireEvent.update(dialog.querySelector<HTMLInputElement>('input')!, name)
    const confirm = Array.from(dialog.querySelectorAll('button')).find(
      (button) => button.textContent?.trim() === 'Delete bucket'
    )!
    await waitFor(() => expect(confirm.hasAttribute('disabled')).toBe(false))
    return confirm
  }

  it('lists every bucket with its size, region and created date, the name linking to its files', async () => {
    const view = render(Buckets)
    await waitFor(() => expect(bucketNames()).toHaveLength(sampleBuckets.length))
    const headers = Array.from(view.container.querySelectorAll('th')).map(
      (th) => th.textContent?.replace('Sort by', '').trim() ?? ''
    )
    expect(headers).toEqual(expect.arrayContaining(['Name', 'Size', 'Region', 'Created']))
    const link = view.getByRole('link', { name: /acme-assets/ })
    expect(link.getAttribute('href')).toBe('/object-storage/acme-assets')
    expect(view.container.textContent).toContain('Europe (Frankfurt)')
    expect(view.getAllByTestId('file-size').length).toBe(sampleBuckets.length)
  })

  it('sorts Size on bytes, not on the display string', async () => {
    const view = render(BucketList, { props: { buckets: sampleBuckets } })
    const head = Array.from(view.container.querySelectorAll('th')).find((th) =>
      th.textContent?.includes('Size')
    )
    await fireEvent.click(head!.querySelector('button')!)
    const bySize = [...sampleBuckets].sort((a, b) => a.bytes - b.bytes).map((b) => b.name)
    await waitFor(() => expect([bySize, [...bySize].reverse()]).toContainEqual(bucketNames()))
  })

  it('emits open from the row menu and create from the heading', async () => {
    const view = render(BucketList, { props: { buckets: sampleBuckets } })
    await fireEvent.click(view.getByRole('button', { name: 'Create bucket' }))
    expect(view.emitted('create')).toHaveLength(1)
    await fireEvent.click(
      await waitFor(() => view.getByRole('button', { name: 'Actions for docs-site' }))
    )
    const open = await waitFor(() => {
      const el = Array.from(document.body.querySelectorAll<HTMLElement>('[role=menuitem]')).find(
        (node) => node.textContent?.trim() === 'Open'
      )
      expect(el).toBeTruthy()
      return el!
    })
    await fireEvent.click(open)
    const [event, bucket] = view.emitted('open')!.at(-1) as [Event, { name: string }]
    expect(event).toBeInstanceOf(Event)
    expect(bucket.name).toBe('docs-site')
  })

  it('asks for the bucket name, then leaves the row until the app drops it', async () => {
    const view = render(BucketList, { props: { buckets: sampleBuckets } })
    await fireEvent.click(await openDelete('staging-uploads'))
    const [, bucket] = view.emitted('delete')!.at(-1) as [Event, { name: string }]
    expect(bucket.name).toBe('staging-uploads')
    expect(bucketNames()).toContain('staging-uploads')
  })

  it('closes the dialog once the app drops the bucket it was asked to delete', async () => {
    const view = render(BucketList, { props: { buckets: sampleBuckets } })
    await fireEvent.click(await openDelete('docs-site'))
    expect(view.emitted('delete')).toHaveLength(1)
    expect(document.body.querySelector('[role=alertdialog]')).not.toBeNull()
    await view.rerender({ buckets: sampleBuckets.filter((bucket) => bucket.name !== 'docs-site') })
    await waitFor(() => expect(document.body.querySelector('[role=alertdialog]')).toBeNull())
  })

  it('keeps the dialog open on a refused delete and closes it when the next delete ends', async () => {
    const view = render(BucketList, { props: { buckets: sampleBuckets } })
    await fireEvent.click(await openDelete('docs-site'))
    await view.rerender({ buckets: sampleBuckets, deleting: true })
    await view.rerender({
      buckets: sampleBuckets,
      deleting: false,
      deleteError: 'The bucket is not empty.'
    })
    const dialog = document.body.querySelector<HTMLElement>('[role=alertdialog]')
    expect(dialog).not.toBeNull()
    expect(dialog!.textContent).toContain('The bucket is not empty.')
    await view.rerender({ buckets: sampleBuckets, deleting: true, deleteError: '' })
    await view.rerender({ buckets: sampleBuckets, deleting: false, deleteError: '' })
    await waitFor(() => expect(document.body.querySelector('[role=alertdialog]')).toBeNull())
  })

  it('keeps the heading and offers the only Create bucket when the account has none', async () => {
    const view = render(BucketList, { props: { buckets: [] } })
    await waitFor(() => expect(view.getByText('No buckets yet')).toBeTruthy())
    expect(view.getAllByRole('button', { name: 'Create bucket' })).toHaveLength(1)
    expect(view.container.querySelector('table')).toBeNull()
  })

  it('shows the error with Try again in place of the table and reads copy from labels', async () => {
    const view = render(BucketList, {
      props: { error: 'Could not load the buckets.', labels: { title: 'Armazenamento' } }
    })
    expect(view.getByText('Armazenamento')).toBeTruthy()
    expect(view.container.querySelector('tr')).toBeNull()
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted('retry')).toHaveLength(1)
  })
})

describe('view/view-file-browser New folder', () => {
  const openNewFolder = async (view: ReturnType<typeof render>) => {
    await userEvent.click(
      view.getAllByRole('button', { name: 'More actions for Add to files' })[0]!
    )
    await userEvent.click(await waitFor(() => view.getByRole('menuitem', { name: 'New folder' })))
    return waitFor(() => view.getByRole('dialog', { name: 'New folder' }))
  }

  it('validates the name on submit and emits create-folder with the open path', async () => {
    const view = render(ViewFileBrowser, { props: { ...viewFileBrowserProps, path: 'site/' } })
    const drawer = await openNewFolder(view)
    const create = within(drawer).getByRole('button', { name: 'Create folder' })
    await userEvent.click(create)
    expect(within(drawer).getByText('Enter a folder name.')).toBeTruthy()
    const input = within(drawer).getByRole('textbox', { name: 'Folder name' })
    await userEvent.type(input, 'a/b')
    await userEvent.click(create)
    expect(within(drawer).getByText("A folder name can't contain a slash.")).toBeTruthy()
    expect(view.emitted('create-folder')).toBeUndefined()
    await userEvent.clear(input)
    await userEvent.type(input, ' images ')
    await userEvent.click(create)
    expect(view.emitted<[Event, unknown]>('create-folder')?.[0]?.[1]).toEqual({
      name: 'images',
      path: 'site/'
    })
  })

  it('keeps the drawer open with folderError and closes it on a clean end', async () => {
    const view = render(ViewFileBrowser, { props: viewFileBrowserProps })
    const drawer = await openNewFolder(view)
    await userEvent.type(within(drawer).getByRole('textbox', { name: 'Folder name' }), 'logs')
    await userEvent.click(within(drawer).getByRole('button', { name: 'Create folder' }))
    await view.rerender({ creatingFolder: true })
    await view.rerender({ creatingFolder: false, folderError: 'A folder named logs exists.' })
    await waitFor(() =>
      expect(within(drawer).getByText('A folder named logs exists.')).toBeTruthy()
    )
    await view.rerender({ creatingFolder: true, folderError: '' })
    await view.rerender({ creatingFolder: false })
    await waitFor(() => expect(view.queryByRole('dialog', { name: 'New folder' })).toBeNull())
  })
})

describe('view/view-file-browser Upload and Move drawers (F13-RF-INT-5)', () => {
  it('opens Upload files as a drawer that closes on Cancel when nothing is picked', async () => {
    const view = render(ViewFileBrowser, { props: { ...viewFileBrowserProps, path: 'site/' } })
    await userEvent.click(view.getAllByRole('button', { name: 'Add to files' })[0]!)
    const drawer = await waitFor(() => view.getByRole('dialog', { name: 'Upload files' }))
    expect(drawer.getAttribute('data-slot')).toBe('drawer-content')
    await userEvent.click(within(drawer).getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(view.queryByRole('dialog', { name: 'Upload files' })).toBeNull())
    expect(document.body.querySelector('[role=alertdialog]')).toBeNull()
  })

  it('opens Move as a drawer and asks before it drops a typed destination', async () => {
    const view = render(ViewFileBrowser, {
      props: {
        ...viewFileBrowserProps,
        path: '20260622162046/',
        entries: sampleFolders['20260622162046/'],
        selectedKeys: ['index.html', '404.html'],
        movable: true,
        defaultMoveOpen: true
      }
    })
    const drawer = await waitFor(() => view.getByRole('dialog', { name: 'Move 2 files' }))
    expect(drawer.getAttribute('data-slot')).toBe('drawer-content')
    await userEvent.type(within(drawer).getByRole('combobox'), 'logs')
    await userEvent.keyboard('{Escape}')
    expect(within(drawer).getByRole('combobox')).toHaveValue('logs')
    await userEvent.click(within(drawer).getByRole('button', { name: 'Cancel' }))
    await userEvent.click(
      await waitFor(() => view.getByRole('button', { name: 'Discard changes' }))
    )
    await waitFor(() => expect(view.queryByRole('dialog', { name: 'Move 2 files' })).toBeNull())
    expect(view.emitted('move')).toBeUndefined()
  })
})

describe('view/view-file-browser with no data passed', () => {
  it('shows the empty state, never the sample', async () => {
    const view = render(ViewFileBrowser)
    await waitFor(() => expect(view.container.textContent).toContain('This folder is empty'))
    expect(view.container.textContent).not.toContain('acme-assets')
    expect(view.container.textContent).not.toContain('robots.txt')
  })

  it('shows an account with no buckets', () => {
    const view = render(BucketList)
    expect(view.container.textContent).toContain('No buckets yet')
    expect(view.container.textContent).not.toContain('docs-site')
  })

  it('opens a folder of the listing the app serves (Preview)', async () => {
    const view = render(Preview)
    await fireEvent.click(view.getByRole('button', { name: 'logs/' }))
    await waitFor(() => expect(view.container.textContent).toContain('access.log'))
  })
})
