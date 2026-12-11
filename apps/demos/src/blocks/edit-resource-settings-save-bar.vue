<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Kbd from '@aziontech/ui/kbd'
  import SaveBar from '@aziontech/ui/save-bar'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './edit-resource.resource-copy'
  import SettingsLeaveDialog, { type SettingsLeaveDialogProps } from './edit-resource-settings-leave-dialog.vue'

  export interface SettingsSaveBarProps {
    /** Whether the bar is up: the form holds edits or a save is in flight. */
    visible?: boolean
    /** The save is in flight: Discard locks and Save spins. */
    saving?: boolean
    /** Label of the Discard button. */
    discardLabel?: string
    /** The leave guard; set, the leave dialog renders with the bar. */
    guard?: SettingsLeaveDialogProps['guard']
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<SettingsSaveBarProps>(), {
    visible: false,
    saving: false,
    discardLabel: '',
    guard: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    save: [event: Event]
    discard: [event: MouseEvent]
  }>()

  defineSlots<{
    /** The status sentence, such as You have unsaved changes. */
    default(): unknown
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const onShortcut = (event: KeyboardEvent) => {
    if (!props.saving) emit('save', event)
  }
</script>

<template>
  <SettingsLeaveDialog
    v-if="guard"
    :guard="guard"
  />
  <Transition
    enter-active-class="transition-[translate,opacity] duration-moderate-02 ease-productive-entrance motion-reduce:transition-none"
    enter-from-class="translate-y-2 opacity-0"
    leave-active-class="transition-[translate,opacity] duration-fast-02 ease-productive-exit motion-reduce:transition-none"
    leave-to-class="translate-y-2 opacity-0"
  >
    <SaveBar
      v-if="visible"
      shortcut="meta+s"
      @save="onShortcut"
    >
      <span
        v-if="saving"
        data-testid="settings-save-bar__saving"
        >{{ copy.savingChanges }}</span
      >
      <slot v-else />
      <template #actions>
        <Button
          type="button"
          :label="discardLabel || copy.discard"
          variant="outline"
          size="medium"
          :disabled="saving"
          @click="(event: MouseEvent) => emit('discard', event)"
        />
        <Button
          variant="primary"
          size="medium"
          :loading="saving"
          @click="(event: MouseEvent) => emit('save', event)"
          :aria-keyshortcuts="shortcutsEnabled ? 'Meta+S Control+S' : undefined"
        >
          {{ copy.save }}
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
