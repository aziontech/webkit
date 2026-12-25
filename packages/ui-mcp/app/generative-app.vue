<script setup lang="ts">
  import GenerativeView from '@aziontech/ui/generative-view'
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import type { GenerativeAction, GenerativeTree } from '@aziontech/ui/utils/generative'
  import { onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'

  import { createMcpAppBridge, type McpAppBridge } from './lib/bridge'
  import {
    FAILED_TREE,
    MCP_APPS_PROTOCOL_VERSION,
    readToolInput,
    readToolResult,
    textOfResult,
    themeOf,
    type ViewInput
  } from './lib/view-state'

  defineOptions({ name: 'GenerativeApp' })

  const APP_INFO = { name: 'azion-ui-generative-view', version: '1.0.0' }

  const tree = shallowRef<GenerativeTree>([])
  const streaming = ref(false)
  const title = ref('')
  const status = ref('')
  const appEl = ref<HTMLElement | null>(null)

  const { announce, prepare } = useAnnouncer()

  let latestAction = 0
  let bridge: McpAppBridge | null = null
  let observer: ResizeObserver | null = null
  let lastHeight = -1

  function show(input: ViewInput, partial: boolean) {
    if (input.tree) tree.value = input.tree
    if (input.title) title.value = input.title
    streaming.value = partial
  }

  function showFailure() {
    tree.value = FAILED_TREE
    streaming.value = false
  }

  function applyContext(context: unknown) {
    const theme = themeOf(context)
    if (!theme) return
    document.documentElement.dataset['theme'] = theme
    document.documentElement.style.colorScheme = theme
  }

  function reportSize() {
    const el = appEl.value
    if (!el || !bridge) return
    const box = el.getBoundingClientRect()
    const height = Math.ceil(box.height)
    if (height === lastHeight) return
    lastHeight = height
    bridge.notify('ui/notifications/size-changed', { width: Math.ceil(box.width), height })
  }

  function showStatus(action: number, message: string) {
    if (action !== latestAction) return
    status.value = message
    announce(message)
  }

  async function onAction(_event: MouseEvent | KeyboardEvent, action: GenerativeAction) {
    if (!bridge) return
    const current = ++latestAction
    status.value = ''
    try {
      const result = await bridge.request('tools/call', {
        name: action.name,
        arguments: action.args ?? {}
      })
      showStatus(current, textOfResult(result) || 'Done.')
    } catch (error) {
      showStatus(
        current,
        error instanceof Error ? error.message.slice(0, 300) : 'The host refused it.'
      )
    }
  }

  async function start(host: Window) {
    const channel = createMcpAppBridge(host)
    bridge = channel
    channel.onNotification('ui/notifications/tool-input-partial', (params) =>
      show(readToolInput(params), true)
    )
    channel.onNotification('ui/notifications/tool-input', (params) =>
      show(readToolInput(params), false)
    )
    channel.onNotification('ui/notifications/tool-result', (params) => {
      const result = readToolResult(params)
      if (result.failed) {
        showFailure()
        return
      }
      show(result.input, false)
    })
    channel.onNotification('ui/notifications/tool-cancelled', () => {
      streaming.value = false
    })
    channel.onNotification('ui/notifications/host-context-changed', applyContext)
    channel.onRequest('ui/resource-teardown', () => ({}))
    const init = await channel.request('ui/initialize', {
      protocolVersion: MCP_APPS_PROTOCOL_VERSION,
      appCapabilities: { availableDisplayModes: ['inline'] },
      appInfo: APP_INFO,
      clientInfo: APP_INFO
    })
    applyContext(hostContextOf(init))
    channel.notify('ui/notifications/initialized', {})
    reportSize()
  }

  function hostContextOf(init: unknown): unknown {
    return init && typeof init === 'object' && 'hostContext' in init ? init.hostContext : null
  }

  onMounted(() => {
    prepare()
    if (appEl.value) {
      observer = new ResizeObserver(reportSize)
      observer.observe(appEl.value)
    }
    if (window.parent !== window) start(window.parent).catch(showFailure)
  })

  onBeforeUnmount(() => {
    latestAction += 1
    observer?.disconnect()
    bridge?.dispose()
  })
</script>

<template>
  <div
    ref="appEl"
    data-testid="generative-app"
    class="flex flex-col gap-(--spacing-sm) p-(--spacing-md) text-(--text-default)"
  >
    <GenerativeView
      :tree="tree"
      :streaming="streaming"
      :aria-label="title"
      @action="onAction"
    />
    <p
      v-if="status"
      class="text-body-sm text-(--text-muted)"
    >
      {{ status }}
    </p>
  </div>
</template>
