import { cleanup, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, ref } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'

import { askBeforeLeaving } from '../../../../../apps/demos/src/lib/leave'
import {
  createGroup,
  createOrganization,
  createWorkspace,
  currentWorkspaceId,
  workspaceCreateOpen,
  workspaceCreateParentId
} from '../../../../../apps/demos/src/lib/workspaces'
import AiChatAppPage from '../../../../../apps/demos/src/pages/ai-chat-app-page.vue'
import ConsoleShellPage from '../../../../../apps/demos/src/pages/console-shell-page.vue'
import { toast } from '../../components/feedback/toast'
import { useLeaveGuard } from '../../composables/use-leave-guard'

const shell = vi.hoisted(() => ({ attrs: {} as Record<string, unknown> }))

vi.mock('../../../../../apps/demos/src/blocks/shell-console.vue', () => ({
  default: {
    inheritAttrs: false,
    setup: (_: unknown, { attrs }: { attrs: Record<string, unknown> }) => {
      shell.attrs = attrs
      return () => null
    }
  }
}))
vi.mock('../../../../../apps/demos/src/blocks/shell-ai-chat.vue', () => ({
  default: {
    inheritAttrs: false,
    setup: (_: unknown, { attrs }: { attrs: Record<string, unknown> }) => {
      shell.attrs = attrs
      return () => null
    }
  }
}))
vi.mock('../../../../../apps/demos/src/pages/ai-chat-page.vue', () => ({
  default: { render: () => null }
}))

const Page = defineComponent(() => () => null)

async function open(page: typeof ConsoleShellPage | typeof AiChatAppPage) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/:rest(.*)*', component: Page }]
  })
  askBeforeLeaving(router)
  await router.push('/console/domains')
  render(page, { global: { plugins: [router] } })
  return () => router.currentRoute.value.path
}

const choose = (value: string) =>
  (shell.attrs.onAccountSelect as (event: MouseEvent, value: string) => void)(
    new MouseEvent('click'),
    value
  )

afterEach(() => {
  cleanup()
  workspaceCreateOpen.value = false
  vi.restoreAllMocks()
})

describe('demos: console shell', () => {
  it('says why an organization with no workspace cannot be opened', async () => {
    const info = vi.spyOn(toast, 'info')
    const at = await open(ConsoleShellPage)
    const organization = createOrganization({ name: 'Acme Labs' })
    choose(`organization:${organization.id}`)
    await waitFor(() => expect(info).toHaveBeenCalledOnce())
    const [message, options] = info.mock.calls[0]!
    expect(message).toBe('Acme Labs has no workspace yet.')
    expect(at()).toBe('/console/domains')
    options?.actions?.[0]?.onClick?.(new MouseEvent('click'))
    expect(workspaceCreateOpen.value).toBe(true)
    expect(workspaceCreateParentId.value).toBe(organization.id)
  })

  it('keeps the workspace when the person stays to keep their edits', async () => {
    const at = await open(ConsoleShellPage)
    const organization = createOrganization({ name: 'Acme West' })
    const group = createGroup({ name: 'General', organizationId: organization.id })
    const workspace = createWorkspace({ name: 'West', groupId: group.id, labels: [] })
    const before = currentWorkspaceId.value
    const draft = ref('saved')
    let guard: ReturnType<typeof useLeaveGuard<string>> | undefined
    const form = render(
      defineComponent(() => {
        guard = useLeaveGuard(draft)
        return () => null
      })
    )
    draft.value = 'edited'
    choose(`organization:${organization.id}`)
    await waitFor(() => expect(guard?.dialogProps.value.open).toBe(true))
    guard?.keepEditing()
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(currentWorkspaceId.value).toBe(before)
    form.unmount()
    choose(`organization:${organization.id}`)
    await waitFor(() => expect(currentWorkspaceId.value).toBe(workspace.id))
    expect(at()).toBe('/console')
  })

  it('names the create entry for the page it opens', async () => {
    await open(ConsoleShellPage)
    const items = (shell.attrs['create-items'] ?? shell.attrs.createItems) as {
      label: string
      href: string
    }[]
    expect(items.find((item) => item.label === 'Workload')).toBeUndefined()
    expect(items.find((item) => item.label === 'Domain')?.href).toBe('/console/domains/create')
  })

  it('opens sign in when the Chat app logs out', async () => {
    const at = await open(AiChatAppPage)
    choose('logout')
    await waitFor(() => expect(at()).toBe('/console/auth/sign-in'))
  })
})
