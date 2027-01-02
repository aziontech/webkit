import { fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'

import VariablesList, {
  type VariablesSavePayload
} from '../../../../blocks/edit/edit-variables/edit-variables.vue'
import { sampleNow, sampleVariables } from '../../../../blocks/edit/edit-variables/sample'
import NetworkList from '../../../../blocks/edit/edit-variables/variants/network-list.vue'
import PasteEnv from '../../../../blocks/edit/edit-variables/variants/paste-env.vue'
import { announced } from '../../announcer'
import { expectNoA11yViolations } from '../../axe'
import { useToastRegion } from '../../toast-region'

useToastRegion()

const dialog = () => document.querySelector('[role="dialog"]') as HTMLElement | null

const visibleText = (element: HTMLElement) => {
  const copy = element.cloneNode(true) as HTMLElement
  copy.querySelectorAll('[aria-hidden="true"]').forEach((node) => node.remove())
  return copy.textContent?.trim()
}

const buttonIn = (root: Document | HTMLElement, text: string) =>
  Array.from(root.querySelectorAll('button')).find(
    (button) => visibleText(button) === text
  ) as HTMLButtonElement

const wait = { timeout: 4000 }
const sample = { variables: sampleVariables, now: sampleNow }

afterEach(() => {
  document.documentElement.style.overflow = ''
  document.body.style.overflow = ''
})

const openedDrawer = async () => {
  await waitFor(() => expect(dialog()).not.toBeNull())
  return dialog() as HTMLElement
}

const openCreate = async () => {
  await userEvent.click(buttonIn(document, 'Create variable'))
  await waitFor(() => expect(dialog()).not.toBeNull())
  const panel = dialog() as HTMLElement
  const [key, value] = Array.from(
    panel.querySelectorAll<HTMLInputElement>('input[id*="-key-"], input[id*="-value-"]')
  )
  return { panel, key, value }
}
describe('variables#NetworkList', () => {
  it('types each entry in the code face', async () => {
    render(NetworkList)
    const inputs = await waitFor(() => {
      const found = document.querySelectorAll('input')
      expect(found.length).toBeGreaterThan(0)
      return found
    })
    const monospace = Array.from(inputs).filter((input) => input.closest('[data-monospace]'))
    expect(monospace.length).toBeGreaterThan(0)
  })

  it('reports invalid and repeated lines, adds every new line as a row and shows each invalid row its error', async () => {
    render(NetworkList)
    const panel = await openedDrawer()
    await waitFor(() => expect(panel.textContent).toContain('7 entries found.'))
    expect(panel.textContent).toContain(
      'Lines 4 and 8 are not an IPv4 or IPv6 address, or a CIDR range; they are added with an error to fix.'
    )
    expect(panel.textContent).toContain('Line 7 is already in the list and will be skipped.')
    await fireEvent.click(buttonIn(panel, 'Add 7 entries'))
    await waitFor(() => expect(panel.querySelectorAll('[data-testid$="__row"]').length).toBe(7))
    expect(panel.textContent).toContain(
      '198.51.100.300 is not an IPv4 or IPv6 address, or a CIDR range.'
    )
    expect(panel.textContent).toContain(
      '192.0.2.0/33 is not an IPv4 or IPv6 address, or a CIDR range.'
    )
    expect(announced()).toBe('7 entries added from the pasted list. 2 need a fix.')
    await expectNoA11yViolations(panel)
  })

  it('focuses the first invalid row on Save, not the valid Name', async () => {
    render(NetworkList)
    const panel = await openedDrawer()
    await fireEvent.click(buttonIn(panel, 'Add 7 entries'))
    await waitFor(() => expect(panel.querySelectorAll('[data-testid$="__row"]').length).toBe(7))
    await fireEvent.click(buttonIn(panel, 'Save'))
    await waitFor(() =>
      expect((document.activeElement as HTMLInputElement).value).toBe('198.51.100.300')
    )
  })
})

describe('variables states open on what they name', () => {
  it.each([
    ['PasteEnv', PasteEnv, 'Variables'],
    ['NetworkList', NetworkList, 'Network Lists']
  ])('%s renders inside its page with the drawer open', async (_, state, title) => {
    const view = render(state)
    expect(view.getByRole('heading', { level: 1, name: title })).toBeTruthy()
    expect(view.container.querySelector('.layout-boundary')).not.toBeNull()
    await openedDrawer()
  })
})

describe('variables#PasteEnv', () => {
  it('adds the pasted pairs as rows and confirms a save in a toast, as the list does', async () => {
    render(PasteEnv)
    const panel = await openedDrawer()
    await waitFor(() => expect(panel.textContent).toContain('3 variables found.'))
    await fireEvent.click(buttonIn(panel, 'Add 3 variables'))
    await waitFor(() => expect(panel.querySelectorAll('input[id*="-key-"]').length).toBe(3))
    expect(panel.textContent).toContain('https://api.example.com. Paste JSON')
    for (const key of ['API_BASE_URL', 'FEATURE_FLAGS']) {
      const input = Array.from(panel.querySelectorAll<HTMLInputElement>('input[id*="-key-"]')).find(
        (el) => el.value === key
      )!
      await fireEvent.update(input, `NEW_${key}`)
    }
    await fireEvent.click(buttonIn(panel, 'Save'))
    await waitFor(() => expect(document.body.textContent).toContain('3 variables created.'), wait)
  })

  it('confirms a single created variable by name', async () => {
    render(PasteEnv)
    const panel = await openedDrawer()
    await fireEvent.click(buttonIn(panel, 'Cancel'))
    await fireEvent.click(buttonIn(panel, 'Save'))
    await waitFor(() => expect(document.body.textContent).toContain('CACHE_TTL created.'), wait)
  })
})

describe('variables#List', () => {
  it('ends the drawer footer with Cancel then Save, and Cancel closes it', async () => {
    render(VariablesList, { props: sample })
    const { panel } = await openCreate()
    const footer = panel.querySelector('[data-testid="panel-footer"]') as HTMLElement
    expect(Array.from(footer.querySelectorAll('button')).map(visibleText)).toEqual([
      'Cancel',
      'Save'
    ])
    await userEvent.click(buttonIn(footer, 'Cancel'))
    await waitFor(() => expect(dialog()).toBeNull(), wait)
  })

  it('draws the key and value fields with InputGroupInput and uppercases the key', async () => {
    render(VariablesList, { props: sample })
    const { key, value } = await openCreate()
    expect(key.dataset.testid).toBe('input-group-input')
    expect(value.dataset.testid).toBe('input-group-input')
    await userEvent.type(key, 'new key')
    expect(key.value).toBe('NEW_KEY')
  })

  it('raises a success toast after creating a variable', async () => {
    render(VariablesList, { props: sample })
    const { panel, key, value } = await openCreate()
    await userEvent.type(key, 'NEW_KEY')
    await userEvent.type(value, 'on')
    await fireEvent.click(buttonIn(panel, 'Save'))
    await waitFor(() => expect(document.body.textContent).toContain('NEW_KEY created.'), wait)
    await waitFor(() => expect(dialog()).toBeNull(), wait)
  })

  it('keeps the drawer open with a danger alert when the save fails', async () => {
    render(VariablesList, {
      props: { ...sample, saveError: 'EditVariables not saved. You are offline.' }
    })
    const { panel, key, value } = await openCreate()
    await userEvent.type(key, 'NEW_KEY')
    await userEvent.type(value, 'on')
    await fireEvent.click(buttonIn(panel, 'Save'))
    await waitFor(
      () =>
        expect(panel.querySelector('[data-testid="variables-save-error"]')?.textContent).toContain(
          'EditVariables not saved.'
        ),
      wait
    )
    expect(dialog()).not.toBeNull()
    expect(key.value).toBe('NEW_KEY')
  })
})

describe('variables data contract', () => {
  const given = [
    {
      id: 'v-100',
      key: 'ACME_REGION',
      value: 'us-east',
      secret: false,
      lastEditor: 'Priya Patel',
      lastEditorAvatar: '',
      lastModified: '2026-11-10T11:55:00Z'
    }
  ]

  it('renders the variables it is given instead of the sample', async () => {
    render(VariablesList, { props: { variables: given } })
    await waitFor(() => expect(document.body.textContent).toContain('ACME_REGION'))
    expect(document.body.textContent).not.toContain('API_BASE_URL')
  })

  it('reads Last modified from the clock it is given, so a server render and the browser agree', async () => {
    render(VariablesList, {
      props: { variables: given, now: new Date('2026-11-10T12:00:00Z') }
    })
    await waitFor(() => expect(document.body.textContent).toContain('5 minutes ago'))
  })

  it('freezes the Key column, so a value scrolled into view keeps its key beside it', async () => {
    render(VariablesList, { props: { variables: given } })
    const header = await waitFor(() => {
      const cell = Array.from(document.querySelectorAll('th')).find((th) =>
        th.textContent?.includes('Key')
      )
      expect(cell).toBeTruthy()
      return cell as HTMLElement
    })
    expect(header.getAttribute('data-frozen')).toBe('start')
  })

  it('rewords the page, the empty state and the drawer through labels', async () => {
    const labels = {
      pageTitle: 'Variáveis',
      emptyTitle: 'Nenhuma variável ainda',
      createDrawerTitle: 'Criar variável'
    }
    render(VariablesList, { props: { variables: [], labels, defaultOpen: true } })
    await waitFor(() => expect(document.body.textContent).toContain('Nenhuma variável ainda'))
    expect(document.body.textContent).toContain('Variáveis')
    const panel = await openedDrawer()
    expect(panel.textContent).toContain('Criar variável')
    expect(panel.textContent).toContain('Add variable')
  })

  it('shows the state-first-use empty state for an empty list', async () => {
    render(VariablesList, { props: { variables: [] } })
    await waitFor(() => expect(document.body.textContent).toContain('No variables yet'))
  })

  it('shows the empty state with no variables, never the sample', async () => {
    const view = render(VariablesList)
    await waitFor(() => expect(view.getByText('No variables yet')).toBeTruthy())
    expect(document.body.textContent).not.toContain('API_BASE_URL')
  })

  it('emits refresh instead of faking a reload', async () => {
    const { emitted } = render(VariablesList, { props: { variables: given } })
    await userEvent.click(document.querySelector('[aria-label="Refresh"]') as HTMLElement)
    expect(emitted().refresh).toHaveLength(1)
  })

  it('emits save with the pairs and waits for saving to end before closing', async () => {
    const saves: VariablesSavePayload[] = []
    const { emitted, rerender } = render(VariablesList, {
      props: {
        variables: given,
        onSave: (_event: Event, payload: VariablesSavePayload) => {
          saves.push(payload)
          void rerender({ variables: given, saving: true })
        }
      }
    })
    const { panel, key, value } = await openCreate()
    await userEvent.type(key, 'NEW_KEY')
    await userEvent.type(value, 'on')
    await fireEvent.click(buttonIn(panel, 'Save'))
    await waitFor(() => expect(saves).toHaveLength(1))
    const [[event, payload]] = emitted().save as [[Event, VariablesSavePayload]]
    expect(event).toBeInstanceOf(Event)
    expect(payload.variable).toBeNull()
    expect(payload.values).toEqual([{ key: 'NEW_KEY', value: 'on', secret: false }])
    expect(dialog()).not.toBeNull()
    await rerender({ variables: given, saving: false })
    await waitFor(() => expect(document.body.textContent).toContain('NEW_KEY created.'), wait)
    await waitFor(() => expect(dialog()).toBeNull(), wait)
  })

  const secret = {
    id: 'v-200',
    key: 'ACME_TOKEN',
    value: '',
    secret: true,
    lastEditor: 'Priya Patel',
    lastEditorAvatar: '',
    lastModified: '2026-11-10T11:55:00Z'
  }

  const rowAction = async (key: string, label: string) => {
    const trigger = await waitFor(() => {
      const found = document.querySelector<HTMLElement>(`[aria-label*="${key}"][aria-haspopup]`)
      expect(found).not.toBeNull()
      return found!
    })
    await userEvent.click(trigger)
    const item = await waitFor(() => {
      const found = Array.from(document.querySelectorAll<HTMLElement>('[role="menuitem"]')).find(
        (node) => node.textContent?.trim() === label
      )
      expect(found).toBeTruthy()
      return found!
    })
    await userEvent.click(item)
  }

  it('saves an edited secret left empty with no value, so the saved secret stays', async () => {
    const { emitted } = render(VariablesList, { props: { variables: [secret] } })
    await rowAction('ACME_TOKEN', 'Edit')
    const panel = await openedDrawer()
    expect(panel.textContent).toContain('Leave the value empty to keep the saved secret')
    const value = panel.querySelector<HTMLInputElement>('input[id*="-value-"]')!
    expect(value.placeholder).toBe('Leave empty to keep')
    expect(value.getAttribute('aria-describedby')).toContain('-keep-')
    await fireEvent.click(buttonIn(panel, 'Save'))
    await waitFor(() => expect(emitted().save).toHaveLength(1))
    const [[, payload]] = emitted().save as [[Event, VariablesSavePayload]]
    expect(payload.values).toEqual([{ key: 'ACME_TOKEN', value: undefined, secret: true }])
  })

  it('focuses the first pair in error, and the first Key when every row is blank', async () => {
    render(VariablesList, { props: { variables: given } })
    const { panel, key, value } = await openCreate()
    await fireEvent.click(buttonIn(panel, 'Save'))
    await waitFor(() => expect(document.activeElement).toBe(key))
    await fireEvent.update(key, 'NEW_KEY')
    await fireEvent.click(buttonIn(panel, 'Save'))
    await waitFor(() => expect(document.activeElement).toBe(value))
  })

  it('asks before Cancel drops a changed drawer, and never adds rows itself', async () => {
    const { emitted } = render(VariablesList, { props: { variables: given } })
    const { panel, key } = await openCreate()
    await userEvent.type(key, 'DRAFT_KEY')
    await userEvent.click(buttonIn(panel, 'Cancel'))
    await waitFor(() => expect(document.querySelector('[role="alertdialog"]')).not.toBeNull())
    await userEvent.click(buttonIn(document, 'Keep editing'))
    await waitFor(() => expect(document.querySelector('[role="alertdialog"]')).toBeNull())
    expect(dialog()).not.toBeNull()
    expect(key.value).toBe('DRAFT_KEY')
    expect(emitted().save).toBeUndefined()
  })

  it('emits clone and leaves the new row to the app', async () => {
    const { emitted } = render(VariablesList, { props: { variables: given } })
    await rowAction('ACME_REGION', 'Clone')
    await waitFor(() => expect(emitted().clone).toHaveLength(1))
    const [[event, variable]] = emitted().clone as [[Event, { key: string }]]
    expect(event).toBeInstanceOf(Event)
    expect(variable.key).toBe('ACME_REGION')
    expect(document.body.textContent).not.toContain('ACME_REGION_COPY')
  })

  it('keeps the delete dialog open with the error and closes it once the delete lands', async () => {
    const { emitted, rerender } = render(VariablesList, {
      props: {
        variables: given,
        onDelete: () => {
          void rerender({ variables: given, deleting: true })
        }
      }
    })
    await rowAction('ACME_REGION', 'Delete')
    const confirm = await waitFor(() => {
      const found = document.querySelector<HTMLElement>('[role="alertdialog"]')
      expect(found).not.toBeNull()
      return found!
    })
    expect(confirm.textContent).toContain('Delete variable')
    expect(confirm.textContent).toContain('The selected variable will be deleted')
    await fireEvent.update(confirm.querySelector('input')!, 'ACME_REGION')
    await fireEvent.click(buttonIn(confirm, 'Delete variable'))
    await waitFor(() => expect(emitted().delete).toHaveLength(1))
    await rerender({ variables: given, deleting: false, deleteError: 'ACME_REGION is in use.' })
    await waitFor(() => expect(confirm.textContent).toContain('ACME_REGION is in use.'))
    expect(document.body.textContent).toContain('ACME_REGION')
    await fireEvent.click(buttonIn(confirm, 'Delete variable'))
    await waitFor(() => expect(emitted().delete).toHaveLength(2))
    await rerender({ variables: [], deleting: false, deleteError: '' })
    await waitFor(() => expect(document.body.textContent).toContain('ACME_REGION deleted.'), wait)
  })

  it('names the delete through the noun of its labels', async () => {
    render(VariablesList, { props: { variables: given, labels: { noun: 'secret' } } })
    await rowAction('ACME_REGION', 'Delete')
    const confirm = await waitFor(() => {
      const found = document.querySelector<HTMLElement>('[role="alertdialog"]')
      expect(found).not.toBeNull()
      return found!
    })
    expect(confirm.textContent).toContain('Delete secret')
    expect(confirm.textContent).toContain('The selected secret will be deleted')
  })

  it('takes its title, description and docs link, and shows a load error with Try again', async () => {
    const { emitted } = render(VariablesList, {
      props: {
        title: 'Environment variables',
        description: 'Values your functions read.',
        docsHref: '',
        error: "The variables didn't load."
      }
    })
    expect(document.body.textContent).toContain('Environment variables')
    expect(document.body.textContent).toContain('Values your functions read.')
    expect(document.body.textContent).not.toContain('API_BASE_URL')
    expect(buttonIn(document, 'Documentation')).toBeUndefined()
    await userEvent.click(buttonIn(document, 'Try again'))
    expect(emitted().retry).toHaveLength(1)
  })

  it('opens on the create drawer with defaultOpen', async () => {
    render(VariablesList, { props: { variables: given, defaultOpen: true } })
    await waitFor(() => expect(dialog()?.textContent).toContain('Create variable'))
  })
})

const apple = /mac/i.test(navigator.platform || navigator.userAgent)
const pressShortcut = (key: string, target: Element = document.body) => {
  const event = new KeyboardEvent('keydown', {
    key,
    metaKey: apple,
    ctrlKey: !apple,
    bubbles: true,
    cancelable: true
  })
  target.dispatchEvent(event)
  return event
}

describe('edit-variables keyboard', () => {
  it('submits the create drawer on Command Enter from a field', async () => {
    const { emitted } = render(VariablesList, { props: sample })
    const { panel, key, value } = await openCreate()
    const save = Array.from(panel.querySelectorAll('button')).find(
      (button) => visibleText(button) === 'Save'
    ) as HTMLButtonElement
    expect(save.getAttribute('aria-keyshortcuts')).toBe('Meta+Enter Control+Enter')
    await userEvent.type(key, 'NEW_KEY')
    await userEvent.type(value, 'on')
    expect(pressShortcut('Enter', value).defaultPrevented).toBe(true)
    await waitFor(() => expect(emitted().save).toHaveLength(1))
  })
})

describe('edit-variables Download CSV', () => {
  it('writes the mask in place of a secret value', async () => {
    let file: Blob | undefined
    const url = vi.spyOn(URL, 'createObjectURL').mockImplementation((blob) => {
      file = blob as Blob
      return 'blob:variables'
    })
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    try {
      const { container } = render(VariablesList, { props: sample })
      await userEvent.click(container.querySelector('[aria-label="Download CSV"]') as HTMLElement)
      await waitFor(() => expect(file).toBeDefined())
      const csv = await file!.text()
      expect(csv).toContain('••••••••')
      expect(csv).not.toContain('sk_example_4f8a2c9e')
      expect(csv).not.toContain('p4ssw0rd-r0t4t3d')
      expect(csv).toContain('API_BASE_URL')
    } finally {
      url.mockRestore()
      click.mockRestore()
    }
  })
})

describe('edit-variables views and Upload', () => {
  const view = (panel: HTMLElement, name: string) =>
    Array.from(panel.querySelectorAll<HTMLElement>('[role="radio"]')).find(
      (option) => option.textContent?.trim() === name
    )!
  const jsonField = (panel: HTMLElement) => panel.querySelector('textarea') as HTMLTextAreaElement

  const upload = async (panel: HTMLElement, text: string) => {
    const click = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(function (
      this: HTMLInputElement
    ) {
      const transfer = new DataTransfer()
      transfer.items.add(new File([text], 'sample.env', { type: 'text/plain' }))
      this.files = transfer.files
      this.dispatchEvent(new Event('change'))
    })
    try {
      await fireEvent.click(buttonIn(panel, 'Upload'))
    } finally {
      click.mockRestore()
    }
  }

  it('stays on JSON with the typed text while it cannot be read', async () => {
    render(VariablesList, { props: sample })
    const { panel } = await openCreate()
    await userEvent.click(view(panel, 'JSON'))
    await waitFor(() => expect(jsonField(panel)).not.toBeNull())
    await fireEvent.update(jsonField(panel), '{"A":"1",}')
    await userEvent.click(view(panel, 'Form'))
    await waitFor(() => expect(document.activeElement).toBe(jsonField(panel)))
    expect(jsonField(panel).value).toBe('{"A":"1",}')
    expect(view(panel, 'JSON').getAttribute('aria-checked')).toBe('true')
    expect(panel.textContent).toContain('Variables must be valid JSON.')
    await fireEvent.update(jsonField(panel), '{"A":"1"}')
    await userEvent.click(view(panel, 'Form'))
    await waitFor(() =>
      expect(panel.querySelector<HTMLInputElement>('input[id*="-key-"]')?.value).toBe('A')
    )
  })

  it('names the lines an uploaded file had to skip', async () => {
    render(VariablesList, { props: sample })
    const { panel } = await openCreate()
    const skipped = () => panel.querySelector('[data-testid="edit-variables__skipped-lines"]')
    await upload(panel, 'api_token=example')
    await waitFor(() => expect(skipped()?.textContent).toContain('Line 1 is not KEY=value'))
    await upload(panel, 'CACHE_TTL=120\nbad line\nregion=us')
    await waitFor(() => expect(skipped()?.textContent).toContain('Lines 2 and 3 are'))
    await waitFor(() =>
      expect(panel.querySelector<HTMLInputElement>('input[id*="-key-"]')?.value).toBe('CACHE_TTL')
    )
    await upload(panel, 'FEATURE=on')
    await waitFor(() => expect(skipped()).toBeNull())
  })
})

describe('edit-variables save failure', () => {
  it('opens the next drawer without the failure of the last save', async () => {
    render(VariablesList, {
      props: { ...sample, saveError: 'Variables not saved. You are offline.' }
    })
    const { panel, key, value } = await openCreate()
    await userEvent.type(key, 'NEW_KEY')
    await userEvent.type(value, 'on')
    await fireEvent.click(buttonIn(panel, 'Save'))
    const failure = () => document.querySelector('[data-testid="variables-save-error"]')
    await waitFor(() => expect(failure()).not.toBeNull())
    await userEvent.click(buttonIn(panel, 'Cancel'))
    await waitFor(() => expect(document.querySelector('[role="alertdialog"]')).not.toBeNull())
    await userEvent.click(buttonIn(document, 'Discard changes'))
    await waitFor(() => expect(dialog()).toBeNull(), wait)
    const next = await openCreate()
    expect(failure()).toBeNull()
    await userEvent.type(next.key, 'NEW_KEY')
    await userEvent.type(next.value, 'on')
    await fireEvent.click(buttonIn(next.panel, 'Save'))
    await waitFor(() => expect(failure()).not.toBeNull())
  })
})
