import { fireEvent, render, screen, waitFor } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import {
  type AzionStorageObjectsResponse,
  toFileBrowserEntries
} from '../../../../blocks/view/view-file-browser/azion-storage'
import SelectionBar from '../../../../blocks/view/view-file-browser/parts/selection-bar.vue'
import EmptyFolder from '../../../../blocks/view/view-file-browser/variants/empty.vue'
import InsideAFolder from '../../../../blocks/view/view-file-browser/variants/inside-a-folder.vue'
import ViewFileBrowser from '../../../../blocks/view/view-file-browser/view-file-browser.vue'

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
  copy.querySelectorAll('[data-slot="narrow-summary"]').forEach((summary) => summary.remove())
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
        labels: {
          addToFiles: 'Adicionar arquivos',
          columnName: 'Nome',
          folderPath: 'Caminho da pasta'
        }
      }
    })
    expect(view.container.textContent).toContain('Adicionar arquivos')
    expect(view.container.textContent).toContain('Nome')
    expect(view.getByRole('navigation', { name: 'Caminho da pasta' })).toBeTruthy()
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
    const view = render(ViewFileBrowser)
    await fireEvent.click(view.getByRole('button', { name: 'logs/' }))
    await waitFor(() => expect(firstCells(view.container as HTMLElement)).toContain('access.log'))
    await fireEvent.click(view.getByRole('button', { name: 'Go up to the parent folder' }))
    await waitFor(() => expect(firstCells(view.container as HTMLElement)).toContain('robots.txt'))
  })

  it('tells a search miss apart from an empty folder and clears it', async () => {
    const view = render(ViewFileBrowser)
    const search = view.getByPlaceholderText('Search in folder')
    await fireEvent.update(search, 'kubernetes')
    await waitFor(() => expect(view.getByText('No matching files')).toBeTruthy())
    expect(view.queryByText('This folder is empty')).toBeNull()
    expect(view.queryByTestId('data-table-pagination')).toBeNull()
    await fireEvent.click(view.getByRole('button', { name: 'Clear search' }))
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
      const view = render(ViewFileBrowser)
      const size = await waitFor(() => view.getAllByText('64 B')[0]!)
      expect(readsLeftToRight(size, '64', 'B')).toBe(true)
      expect(size.getAttribute('data-slot')).toBe('file-size')
      expect(size.getAttribute('value')).toBe('64')
      const time = view.container.querySelector('time')!
      expect(time.getAttribute('dir')).toBe('auto')
      const folder = view.getAllByRole('button').find((b) => b.textContent?.trim().endsWith('/'))!
      expect(getComputedStyle(folder).direction).toBe('ltr')
    } finally {
      document.documentElement.removeAttribute('dir')
    }
  })

  it('shows the error message with Retry in place of the table', async () => {
    const view = render(ViewFileBrowser, {
      props: { error: "Couldn't load the files in this folder. Check your connection and retry." }
    })
    expect(view.getByText(/Couldn't load the files in this folder/)).toBeTruthy()
    expect(view.container.querySelector('tr')).toBeNull()
    await fireEvent.click(view.getByRole('button', { name: 'Retry' }))
    expect(view.emitted('retry')).toHaveLength(1)
  })

  it('emits move with the selected files and the destination from the Move dialog', async () => {
    const view = render(ViewFileBrowser, {
      props: {
        path: '20260622162046/',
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
        path: '20260622162046/',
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
    const view = render(SelectionBar, { props: { selectedCount: 2, movableSelection: false } })
    const move = view.getByRole('button', { name: /Move/ })
    expect(move.getAttribute('aria-disabled')).toBe('true')
    expect(move.getAttribute('title')).toBe("Folders can't be moved. Select one or more files.")
  })
})
