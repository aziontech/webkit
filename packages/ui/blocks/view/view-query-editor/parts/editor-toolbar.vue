<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Kbd from '@aziontech/ui/kbd'
  import { toAriaKeyshortcuts, useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'

  export interface EditorToolbarProps {
    /** A query is in flight: Run query spins and the other actions lock. */
    running?: boolean
    /** The history panel is open; while it is closed a History button shows on small screens. */
    historyOpen?: boolean
  }

  withDefaults(defineProps<EditorToolbarProps>(), { running: false, historyOpen: true })

  const emit = defineEmits<{
    run: [event: MouseEvent]
    templates: []
    'show-history': []
  }>()
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
</script>

<template>
  <div
    class="flex flex-wrap items-center gap-(--spacing-xs) border-b border-(--border-default) p-(--spacing-xs)"
  >
    <div
      v-if="!historyOpen"
      class="flex shrink-0 md:hidden"
    >
      <Button
        label="History"
        icon="az az-history"
        variant="outline"
        size="medium"
        @click="emit('show-history')"
      />
    </div>
    <Button
      variant="primary"
      size="medium"
      class="shrink-0"
      icon="az az-play"
      :loading="running"
      :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
      @click="(event: MouseEvent) => emit('run', event)"
    >
      Run query
      <span
        v-if="shortcutsEnabled"
        class="max-lg:hidden pointer-coarse:hidden"
        aria-hidden="true"
      >
        <Kbd
          meta
          key-name="enter"
          size="small"
        />
      </span>
    </Button>
    <div class="ms-auto flex items-center gap-(--spacing-xs)">
      <Button
        label="Prettify"
        variant="outline"
        size="medium"
        icon="az az-align-left"
        :disabled="running"
      />
      <Button
        label="Templates"
        variant="outline"
        size="medium"
        icon="az az-bolt"
        :disabled="running"
        @click="emit('templates')"
      />
    </div>
  </div>
</template>
