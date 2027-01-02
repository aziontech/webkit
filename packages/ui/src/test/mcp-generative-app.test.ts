import userEvent from '@testing-library/user-event'
import { cleanup, render, screen } from '@testing-library/vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import GenerativeApp from '../../../ui-mcp/app/generative-app.vue'

interface Message {
  jsonrpc: '2.0'
  id?: number
  method?: string
  params?: Record<string, unknown>
}

const TREE = [
  { component: 'Button', key: 'purge', props: { label: 'Purge cache' }, action: { name: 'purge' } }
]

let frame: HTMLIFrameElement
let sent: Message[]
const ownParent = window.parent

const setParent = (value: Window) =>
  Object.defineProperty(window, 'parent', { value, configurable: true, writable: true })

const reply = (message: Record<string, unknown>) =>
  window.dispatchEvent(
    new MessageEvent('message', {
      source: frame.contentWindow,
      data: { jsonrpc: '2.0', ...message }
    })
  )

const callsOf = (method: string) => sent.filter((message) => message.method === method)

const requestOf = (method: string, index = 0) =>
  vi.waitFor(() => {
    const call = callsOf(method)[index]
    if (!call) throw new Error(`${method} #${index} was not sent`)
    return call
  })

const announced = () => document.querySelector('[data-azion-announcer]')

async function showTree() {
  const init = await requestOf('ui/initialize')
  reply({ id: init.id, result: { hostContext: {} } })
  await requestOf('ui/notifications/initialized')
  reply({ method: 'ui/notifications/tool-input', params: { arguments: { tree: TREE } } })
  return screen.findByRole('button', { name: 'Purge cache' })
}

beforeEach(() => {
  sent = []
  frame = document.createElement('iframe')
  document.body.append(frame)
  const host = frame.contentWindow
  if (!host) throw new Error('The host frame has no window.')
  host.addEventListener('message', (event) => sent.push(event.data))
  setParent(host)
})

afterEach(() => {
  cleanup()
  setParent(ownParent)
  frame.remove()
  announced()?.remove()
})

describe('the render_ui MCP App', () => {
  it('names itself with appInfo, the field the MCP Apps schema requires', async () => {
    render(GenerativeApp)
    const init = await requestOf('ui/initialize')
    expect(init.params).toMatchObject({
      protocolVersion: '2026-01-26',
      appCapabilities: {},
      appInfo: { name: 'azion-ui-generative-view', version: '1.0.0' }
    })
  })

  it('says the view could not be drawn when the host refuses the handshake', async () => {
    render(GenerativeApp)
    const init = await requestOf('ui/initialize')
    reply({ id: init.id, error: { code: -32602, message: 'Invalid params' } })
    expect(await screen.findByText('This view could not be drawn.')).toBeVisible()
    expect(callsOf('ui/notifications/initialized')).toHaveLength(0)
  })

  it('announces an action result in a live region that was there before it', async () => {
    render(GenerativeApp)
    const button = await showTree()
    const region = announced()
    expect(region).not.toBeNull()
    await userEvent.click(button)
    const call = await requestOf('tools/call')
    reply({ id: call.id, result: { content: [{ type: 'text', text: 'Purged the cache.' }] } })
    await vi.waitFor(() => expect(region?.textContent).toBe('Purged the cache.'))
    expect(announced()).toBe(region)
    const shown = screen.getByTestId('generative-app').querySelector(':scope > p')
    expect(shown?.textContent?.trim()).toBe('Purged the cache.')
    expect(shown?.hasAttribute('role')).toBe(false)
  })

  it('keeps the result of the latest action when an older one answers last', async () => {
    render(GenerativeApp)
    const button = await showTree()
    await userEvent.click(button)
    const first = await requestOf('tools/call')
    await userEvent.click(button)
    const second = await requestOf('tools/call', 1)
    reply({ id: second.id, result: { content: [{ type: 'text', text: 'Second.' }] } })
    await vi.waitFor(() => expect(announced()?.textContent).toBe('Second.'))
    reply({ id: first.id, error: { code: -32000, message: 'First failed.' } })
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(announced()?.textContent).toBe('Second.')
    expect(screen.queryByText('First failed.')).toBeNull()
  })
})
