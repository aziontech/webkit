// Screen-reader smoke: what assistive technology reads for each overlay once open and for the
// form blocks and the console shell's landmarks, pinned as Playwright accessibility-tree snapshots (`locator.ariaSnapshot()`
// through the `ariaSnapshot` browser command). Axe checks rules; these snapshots pin the
// result: roles, names, states and order. A change here is reviewed like a visual diff.
import './reflow.css'

import { cleanup, render, screen } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { commands, userEvent } from 'vitest/browser'
import type { Component } from 'vue'
import { defineComponent, h, nextTick } from 'vue'

import SinglePageCreate from '../../blocks/create/create-page/create-page.vue'
import ConsoleShell from '../../blocks/shell/shell-console/shell-console.vue'
import FormValidationSectionRejected from '../../blocks/state/state-form-validation/variants/section-rejected.vue'
import CommandDefault from '../../examples/command/default.vue'
import DialogDefault from '../../examples/dialog/default.vue'
import DrawerDefault from '../../examples/drawer/default.vue'
import DropdownMenuDefault from '../../examples/dropdown-menu/default.vue'
import MultiSelectDefault from '../../examples/multi-select/default.vue'
import NavigationMenuDefault from '../../examples/navigation-menu/default.vue'
import PopoverAnatomy from '../../examples/popover/anatomy.vue'
import PopoverDefault from '../../examples/popover/default.vue'
import SelectDefault from '../../examples/select/default.vue'

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

const settle = async () => {
  await nextTick()
  for (let i = 0; i < 4; i += 1) await frame()
  await new Promise((resolve) => setTimeout(resolve, 150))
}

async function openAndRead(
  component: Component,
  opener: () => HTMLElement,
  scope: string
): Promise<string> {
  render(component)
  await settle()
  await userEvent.click(opener())
  await settle()
  return commands.ariaSnapshot(scope)
}

const byRole = (role: string, name?: string | RegExp): HTMLElement => {
  const nodes = [...document.querySelectorAll<HTMLElement>(`[role="${role}"], ${role}`)]
  const match = nodes.find((node) => {
    if (name === undefined) return true
    const label = node.getAttribute('aria-label') ?? node.textContent ?? ''
    return typeof name === 'string' ? label.trim() === name : name.test(label)
  })
  if (!match) throw new Error(`no ${role} named ${String(name)}`)
  return match
}

const button = (name: string): HTMLElement => screen.getByRole('button', { name })

afterEach(() => cleanup())

describe('screen-reader smoke · overlays', () => {
  it('Dialog', async () => {
    const snapshot = await openAndRead(
      DialogDefault,
      () => button('Rename application'),
      '[role="dialog"]'
    )
    expect(snapshot).toMatchInlineSnapshot(`
      "- dialog "Rename application":
        - heading "Rename application" [level=2]
        - button "Close"
        - paragraph: The new name shows in the console and in the API. URLs and domains do not change.
        - group:
          - text: Name
          - textbox "Name":
            - /placeholder: ""
        - button "Cancel"
        - button "Rename""
    `)
  })

  it('Drawer', async () => {
    const snapshot = await openAndRead(
      DrawerDefault,
      () => button('Edit cache settings'),
      '[role="dialog"]'
    )
    expect(snapshot).toMatchInlineSnapshot(`
      "- dialog "Cache settings":
        - form "Cache settings":
          - heading "Cache settings" [level=2]
          - paragraph: How long edge nodes and browsers keep a copy of each response.
          - button "Close"
          - group "Expiration":
            - text: Expiration
            - paragraph: Edge nodes ask the origin again once a copy expires.
            - group:
              - text: Edge cache TTL
              - spinbutton "Edge cache TTL" [required]: "3600"
              - button "Increment"
              - button "Decrement"
              - paragraph: In seconds. 3600 keeps a copy for one hour.
            - group:
              - text: Browser cache
              - combobox "Browser cache": Honor origin headers
              - paragraph: What the response tells browsers to keep.
          - button "Cancel"
          - button "Save""
    `)
  })

  it('Popover', async () => {
    const snapshot = await openAndRead(
      PopoverDefault,
      () => button('Open popover'),
      '[role="dialog"]'
    )
    expect(snapshot).toMatchInlineSnapshot(`
      "- dialog "Popover title":
        - heading "Popover title" [level=2]
        - button "Close"
        - text: This content is rendered inside the popover panel."
    `)
  })

  it('Popover header and footer add no page landmark', async () => {
    const snapshot = await openAndRead(
      PopoverAnatomy,
      () => document.querySelector<HTMLElement>('[aria-haspopup="dialog"]') as HTMLElement,
      'body'
    )
    expect(document.querySelector('[data-slot="popover-footer"]')).not.toBeNull()
    expect(snapshot).not.toMatch(/\b(contentinfo|banner)\b/)
  })

  it('DropdownMenu', async () => {
    const snapshot = await openAndRead(
      DropdownMenuDefault,
      () => button('Account menu'),
      '[role="menu"]'
    )
    expect(snapshot).toMatchInlineSnapshot(`
      "- menu "Account menu":
        - group:
          - menuitem "Profile"
          - menuitem "Settings"
          - menuitem "Billing"
          - menuitem "Invite members"
          - menuitem "Audit log"
          - menuitem "Sign out""
    `)
  })

  it('Select', async () => {
    const snapshot = await openAndRead(SelectDefault, () => byRole('combobox'), 'body')
    expect(snapshot).toMatchInlineSnapshot(`
      "- group:
        - text: Region
        - combobox "Region" [expanded]: Select a region
      - listbox "Region":
        - option "US East (us-east-1)"
        - option "US West (us-west-2)"
        - option "South America (sa-east-1)"
        - option "Europe Central (eu-central-1)""
    `)
  })

  it('MultiSelect', async () => {
    const snapshot = await openAndRead(MultiSelectDefault, () => byRole('combobox'), 'body')
    expect(snapshot).toMatchInlineSnapshot(`
      "- group:
        - text: Regions
        - combobox "Regions" [expanded]: US East (us-east-1)
      - listbox "Regions":
        - option "US East (us-east-1)" [selected]
        - option "US West (us-west-2)"
        - option "South America (sa-east-1)"
        - option "Europe Central (eu-central-1)""
    `)
  })

  it('Command', async () => {
    const snapshot = await openAndRead(CommandDefault, () => button('Search'), '[role="dialog"]')
    expect(snapshot).toMatchInlineSnapshot(`
      "- dialog "Command menu":
        - heading "Command menu" [level=2]
        - button "Close"
        - combobox "Search commands…" [expanded]
        - listbox "Command menu":
          - group "Suggestions":
            - text: Suggestions
            - option "Deploy project" [selected]
            - option "Create application"
            - option "Go to settings"
          - group "Commands":
            - text: Commands
            - option "Search everything Ctrl K"
            - option "New application Ctrl N"
            - option "Toggle theme Ctrl ⇧ L""
    `)
  })

  it('NavigationMenu', async () => {
    const snapshot = await openAndRead(
      NavigationMenuDefault,
      () => button('Solutions'),
      'nav[aria-label="Acme"]'
    )
    expect(snapshot).toMatchInlineSnapshot(`
      "- navigation "Acme":
        - list:
          - listitem:
            - button "Solutions" [expanded]
          - listitem:
            - button "Products""
    `)
  })
})

describe('screen-reader smoke · form blocks', () => {
  it('form-validation (section rejected)', async () => {
    render(FormValidationSectionRejected)
    await settle()
    expect(await commands.ariaSnapshot('form')).toMatchInlineSnapshot(`
      "- form "Create service":
        - group "Create service":
          - text: Create service
          - heading "General" [level=2]
          - list:
            - listitem:
              - text: Name
              - paragraph: Give a unique and descriptive name to identify the service.
              - textbox "Name" [required]:
                - /placeholder: ""
                - text: checkout-web
          - heading "Delivery settings" [level=2]
          - list:
            - listitem:
              - text: Protocol usage
              - radiogroup "Protocol usage":
                - radio "HTTP support"
                - text: HTTP support Use only the HTTP protocol. Select from the available HTTP ports.
                - radio "HTTP and HTTPS support" [checked]
                - text: HTTP and HTTPS support Use both HTTP and HTTPS protocols. Select from the available HTTP and HTTPS ports.
                - radio "HTTP/3 support"
                - text: HTTP/3 support Use both HTTP and HTTPS protocols and enable HTTP/3 support. Only available for HTTP port 80 and HTTPS port 443.
            - listitem:
              - text: HTTP ports
              - paragraph: The ports the service listens on for HTTP traffic.
              - combobox "HTTP ports" [required]: 80 (default)
          - heading "Features" [level=2]
          - list:
            - listitem:
              - text: Compression
              - paragraph: Compress responses with gzip or Brotli before they are sent.
              - switch "Compression" [checked]
            - listitem:
              - text: Rate limiting
              - paragraph: Limit how many requests a single client can send per minute.
              - switch "Rate limiting"
            - listitem:
              - text: Image optimization
              - paragraph: Resize, crop, and convert images on the fly through URL parameters.
              - switch "Image optimization"
            - listitem:
              - text: Secondary cache
              - paragraph: Add a second caching layer to reduce requests to the origin.
              - switch "Secondary cache"
          - heading "Origin" [level=2]
          - alert:
            - text: "Origin \\"web-origin-prod\\" no longer exists. Another user deleted it while you were filling in this form, so the service wasn't created. Nothing else was lost: reload the origin list and select another one."
            - button "Reload origins"
          - list:
            - listitem:
              - text: Origin
              - paragraph: The origin that serves this service’s content. Origins are shared across the account, so anyone on it can change one.
              - combobox "Origin" [invalid] [required]: web-origin-prod
              - alert: This origin no longer exists.
            - listitem:
              - text: Host header
              - paragraph: Identify a virtualhost sent in the Host header to the origin.
              - textbox "Host header" [required]:
                - /placeholder: ""
                - text: "\${host}"
          - heading "Cache expiration policies" [level=2]
          - list:
            - listitem:
              - text: Browser maximum TTL
              - paragraph: How long browsers may keep a cached response, in seconds.
              - spinbutton "Browser maximum TTL in seconds": "0"
              - button "Increment"
              - button "Decrement"
            - listitem:
              - text: Cache maximum TTL
              - paragraph: How long the cache may keep a response, in seconds. A secondary cache requires a TTL of at least 3 seconds.
              - spinbutton "Cache maximum TTL in seconds": "60"
              - button "Increment"
              - button "Decrement"
          - heading "Debug rules" [level=2]
          - list:
            - listitem:
              - text: Active
              - paragraph: Rules that were successfully executed will be listed in the request logs and in the trace of each event.
              - switch "Active"
        - button "Cancel"
        - button "Save""
    `)
  })

  it('create-page', async () => {
    render(SinglePageCreate)
    await settle()
    expect(await commands.ariaSnapshot('form')).toMatchInlineSnapshot(`
      "- form "Create domain":
        - heading "Create domain" [level=1]
        - paragraph: A domain holds the DNS records that answer authoritatively for a hostname.
        - group "Create domain":
          - text: Create domain
          - heading "General" [level=2]
          - button "More information"
          - list:
            - listitem:
              - text: Name
              - paragraph: Identifies the domain in this list. It is not the hostname.
              - group:
                - textbox "Name" [required]:
                  - /placeholder: My domain
            - listitem:
              - text: Domain name
              - paragraph: The root hostname this domain answers for, without a subdomain.
              - group:
                - textbox "Domain name" [required]:
                  - /placeholder: example.com
          - heading "Tags" [level=2]
          - button "More information"
          - group:
            - paragraph: No tags associated with the resource.
            - button "Add new tag"
            - paragraph: You can add 50 more tags.
          - heading "Advanced" [level=2]:
            - button "Advanced"
        - button "Cancel"
        - button "Save""
    `)
  })
})

describe('screen-reader smoke · console blocks', () => {
  it('shell-console landmarks and header', async () => {
    render(
      defineComponent({
        render: () => h('div', { style: { width: '1280px' } }, [h(ConsoleShell)])
      })
    )
    await settle()
    const page = await commands.ariaSnapshot('[data-testid="console-layout"]')
    const landmarks = page
      .split('\n')
      .filter((line) => !line.startsWith(' '))
      .join('\n')
    expect(landmarks).toMatchInlineSnapshot(`
      "- link "Skip to content":
      - navigation "Sections":
      - navigation "Main navigation":
      - banner "Global header":
      - main:"
    `)
    expect(await commands.ariaSnapshot('[data-testid="console-layout__header"]'))
      .toMatchInlineSnapshot(`
        "- banner "Global header":
          - button "Collapse sidebar" [expanded]
          - button "Search"
          - link "Create":
            - /url: /create
          - link "Agent":
            - /url: /assistant"
      `)
  })
})
