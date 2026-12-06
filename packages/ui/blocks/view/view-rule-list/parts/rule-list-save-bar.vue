<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Kbd from '@aziontech/ui/kbd'
  import SaveBar from '@aziontech/ui/save-bar'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'

  export interface RuleListSaveBarProps {
    /** How many moves and switches are not saved. */
    changeCount: number
    /** The save is in flight. */
    saving: boolean
  }

  defineProps<RuleListSaveBarProps>()

  const emit = defineEmits<{
    discard: [event: MouseEvent]
    review: [event: MouseEvent]
    shortcut: []
  }>()

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
</script>

<template>
  <SaveBar
    shortcut="meta+s"
    @save="emit('shortcut')"
  >
    {{ changeCount }} {{ changeCount === 1 ? 'change' : 'changes' }} to the rules, not saved yet.
    <template #actions>
      <Button
        type="button"
        label="Discard"
        variant="outline"
        size="medium"
        :disabled="saving"
        @click="(event: MouseEvent) => emit('discard', event)"
      />
      <Button
        type="button"
        variant="primary"
        size="medium"
        :disabled="saving"
        @click="(event: MouseEvent) => emit('review', event)"
        :aria-keyshortcuts="shortcutsEnabled ? 'Meta+S Control+S' : undefined"
      >
        Review changes
        <span
          v-if="shortcutsEnabled"
          class="pointer-coarse:hidden"
          aria-hidden="true"
          data-testid="shortcut-hint"
        >
          <Kbd
            meta
            size="small"
            >S</Kbd
          >
        </span>
      </Button>
    </template>
  </SaveBar>
</template>
