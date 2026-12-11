<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Kbd from '@aziontech/ui/kbd'
  import SaveBar from '@aziontech/ui/save-bar'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'

  export interface FunctionSaveBarProps {
    /** The bar shows: there are unsaved edits or a save is in flight. */
    open: boolean
    /** The save is in flight. */
    saving: boolean
    /** Why the save failed. */
    error: string
  }

  defineProps<FunctionSaveBarProps>()

  const emit = defineEmits<{
    save: [event: Event]
    shortcut: [event: KeyboardEvent]
    discard: [event: MouseEvent]
  }>()
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
</script>

<template>
  <Transition
    enter-active-class="transition-[translate,opacity] duration-moderate-02 ease-productive-entrance motion-reduce:transition-none"
    enter-from-class="translate-y-2 opacity-0"
    leave-active-class="transition-[translate,opacity] duration-fast-02 ease-productive-exit motion-reduce:transition-none"
    leave-to-class="translate-y-2 opacity-0"
  >
    <SaveBar
      v-if="open"
      shortcut="meta+s"
      @save="(event: KeyboardEvent) => emit('shortcut', event)"
    >
      <template
        v-if="error"
        #leading
      >
        <Alert
          severity="danger"
          size="small"
          :label="error"
          data-testid="code-editor-save-error"
        />
      </template>
      {{ saving ? 'Saving changes…' : 'You have unsaved changes.' }}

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
          variant="primary"
          size="medium"
          :loading="saving"
          @click="(event: Event) => emit('save', event)"
          :aria-keyshortcuts="shortcutsEnabled ? 'Meta+S Control+S' : undefined"
        >
          Save
          <Kbd
            meta
            size="small"
            aria-hidden="true"
            >S</Kbd
          >
        </Button>
      </template>
    </SaveBar>
  </Transition>
</template>
