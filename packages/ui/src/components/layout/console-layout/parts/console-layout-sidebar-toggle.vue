<script setup lang="ts">
  import { computed } from 'vue'

  import { isTypingTarget } from '../../../../composables/use-shortcuts/lib/typing-target'
  import { useShortcuts } from '../../../../composables/use-shortcuts/use-shortcuts'
  import { useShortcutsEnabled } from '../../../../composables/use-shortcuts/use-shortcuts-enabled'
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import IconButton from '../../../action/icon-button/icon-button.vue'
  import { LazyTooltip } from '../../../overlay/tooltip/lib/lazy-tooltip'

  defineOptions({ name: 'ConsoleLayoutSidebarToggle' })

  interface Props {
    /** Id of the sidebar's body, the region the button shows and hides. */
    panelId: string
    /** Test id of the layout that owns the button. */
    layoutTestId: string
  }

  defineProps<Props>()

  /** Whether the sidebar beside the icon bar is open. Use with `v-model:open`. */
  const open = defineModel<boolean>('open', { default: true })

  const { t } = useTranslate({ sidebar: en.sidebar })
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  const label = computed(() => (open.value ? t('sidebar.collapse') : t('sidebar.expand')))

  const whenIdle = () => !isTypingTarget(globalThis.document?.activeElement ?? null)

  const onToggle = () => {
    open.value = !open.value
  }

  useShortcuts([
    { keys: 'meta+b', handler: onToggle, when: whenIdle },
    { keys: 'ctrl+b', handler: onToggle, when: whenIdle }
  ])
</script>

<template>
  <LazyTooltip
    :content="label"
    side="bottom"
  >
    <IconButton
      icon="az az-panel-left"
      :aria-label="label"
      :aria-expanded="open"
      :aria-controls="panelId"
      :aria-keyshortcuts="shortcutsEnabled ? 'Control+B Meta+B' : undefined"
      variant="ghost"
      size="medium"
      class="-ms-(--spacing-xs)"
      :data-testid="`${layoutTestId}__sidebar-toggle`"
      @click="onToggle"
    />
  </LazyTooltip>
</template>
