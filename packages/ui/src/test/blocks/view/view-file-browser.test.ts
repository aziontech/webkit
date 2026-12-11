import { fireEvent, render, screen, waitFor, within } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'

import {
  type AzionStorageObjectsResponse,
  toFileBrowserEntries
} from '../../../../blocks/view/view-file-browser/azion-storage'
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
    await fireEvent.click(view.getByRole('button', { name: '..' }))
    await waitFor(() => expect(firstCells(view.container as HTMLElement)).toContain('robots.txt'))
  })

  it('tells a filter miss apart from an empty folder and clears it', async () => {
    const view = render(ViewFileBrowser)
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
      const view = render(ViewFileBrowser)
      const size = await waitFor(() => view.getAllByText('64 B')[0]!)
      expect(readsLeftToRight(size, '64', 'B')).toBe(true)
      const time = view.container.querySelector('time')!
      expect(time.getAttribute('dir')).toBe('auto')
      const folder = view.getAllByRole('button').find((b) => b.textContent?.trim().endsWith('/'))!
      expect(getComputedStyle(folder.querySelector('[dir]')!).direction).toBe('ltr')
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

describe('view/view-file-browser New folder', () => {
  const openNewFolder = async (view: ReturnType<typeof render>) => {
    await userEvent.click(
      view.getAllByRole('button', { name: 'More actions for Add to files' })[0]!
    )
    await userEvent.click(await waitFor(() => view.getByRole('menuitem', { name: 'New folder' })))
    return waitFor(() => view.getByRole('dialog', { name: 'New folder' }))
  }

  it('validates the name on submit and emits create-folder with the open path', async () => {
    const view = render(ViewFileBrowser, { props: { path: 'site/' } })
    const dialog = await openNewFolder(view)
    const create = within(dialog).getByRole('button', { name: 'Create folder' })
    await userEvent.click(create)
    expect(within(dialog).getByText('Enter a folder name.')).toBeTruthy()
    const input = within(dialog).getByRole('textbox', { name: 'Folder name' })
    await userEvent.type(input, 'a/b')
    await userEvent.click(create)
    expect(within(dialog).getByText("A folder name can't contain a slash.")).toBeTruthy()
    expect(view.emitted('create-folder')).toBeUndefined()
    await userEvent.clear(input)
    await userEvent.type(input, ' images ')
    await userEvent.click(create)
    expect(view.emitted<[Event, unknown]>('create-folder')?.[0]?.[1]).toEqual({
      name: 'images',
      path: 'site/'
    })
  })

  it('keeps the dialog open with folderError and closes it on a clean end', async () => {
    const view = render(ViewFileBrowser)
    const dialog = await openNewFolder(view)
    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Folder name' }), 'logs')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Create folder' }))
    await view.rerender({ creatingFolder: true })
    await view.rerender({ creatingFolder: false, folderError: 'A folder named logs exists.' })
    await waitFor(() =>
      expect(within(dialog).getByText('A folder named logs exists.')).toBeTruthy()
    )
    await view.rerender({ creatingFolder: true, folderError: '' })
    await view.rerender({ creatingFolder: false })
    await waitFor(() => expect(view.queryByRole('dialog', { name: 'New folder' })).toBeNull())
  })
})
