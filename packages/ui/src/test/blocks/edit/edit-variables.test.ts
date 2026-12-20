import { fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'

import VariablesList, {
  type VariablesSavePayload
} from '../../../../blocks/edit/edit-variables/edit-variables.vue'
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
})

describe('variables states open on what they name', () => {
  it.each([
    ['PasteEnv', PasteEnv, 'Variables'],
    ['NetworkList', NetworkList, 'Network lists']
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
    render(VariablesList)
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
    render(VariablesList)
    const { key, value } = await openCreate()
    expect(key.dataset.testid).toBe('input-group-input')
    expect(value.dataset.testid).toBe('input-group-input')
    await userEvent.type(key, 'new key')
    expect(key.value).toBe('NEW_KEY')
  })

  it('raises a success toast after creating a variable', async () => {
    render(VariablesList)
    const { panel, key, value } = await openCreate()
    await userEvent.type(key, 'NEW_KEY')
    await userEvent.type(value, 'on')
    await fireEvent.click(buttonIn(panel, 'Save'))
    await waitFor(() => expect(document.body.textContent).toContain('NEW_KEY created.'), wait)
    await waitFor(() => expect(dialog()).toBeNull(), wait)
  })

  it('keeps the drawer open with a danger alert when the save fails', async () => {
    render(VariablesList, { props: { saveError: 'EditVariables not saved. You are offline.' } })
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
    const { emitted } = render(VariablesList)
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
