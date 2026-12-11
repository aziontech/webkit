<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Kbd from '@aziontech/ui/kbd'
  import SaveBar from '@aziontech/ui/save-bar'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { computed, ref } from 'vue'

  import {
    DEPLOYMENT_SETTINGS_COPY,
    type DeploymentSettingsCopy
  } from './account-deployment-settings.deployment-settings-copy'

  export interface DeploymentSaveBarProps {
    /** The defaults differ from the saved ones. */
    dirty: boolean
    /** The defaults save is in flight. */
    saving: boolean
    /** Names of the settings the save rewrites with Apply to existing; empty rewrites none. */
    rewritten: string[]
    /** The binding policy those settings take. */
    bindingLabel: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DeploymentSettingsCopy>
  }

  const props = withDefaults(defineProps<DeploymentSaveBarProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    'save-shortcut': [event: KeyboardEvent]
    discard: [event: MouseEvent]
    save: [event: MouseEvent]
  }>()

  const copy = computed<DeploymentSettingsCopy>(() => ({
    ...DEPLOYMENT_SETTINGS_COPY,
    ...props.labels
  }))

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const { formatList } = useLocale()
  const confirmOpen = ref(false)
  const count = computed(() => props.rewritten.length)
  const message = computed(() =>
    count.value
      ? copy.value.saveBarRewrite(count.value, props.bindingLabel)
      : copy.value.saveBarMessage
  )
  const confirmDescription = computed(() =>
    copy.value.confirmRewriteDescription(
      formatList(props.rewritten),
      count.value,
      props.bindingLabel
    )
  )

  const onSaveShortcut = (event: KeyboardEvent) => {
    if (count.value) confirmOpen.value = true
    else emit('save-shortcut', event)
  }
  const discard = (event: MouseEvent) => emit('discard', event)
  const save = (event: MouseEvent) => {
    if (count.value) confirmOpen.value = true
    else emit('save', event)
  }
  const confirmSave = (event: MouseEvent) => {
    confirmOpen.value = false
    emit('save', event)
  }
</script>

<template>
  <Transition
    enter-active-class="transition-[translate,opacity] duration-moderate-02 ease-productive-entrance motion-reduce:transition-none"
    enter-from-class="translate-y-2 opacity-0"
    leave-active-class="transition-[translate,opacity] duration-fast-02 ease-productive-exit motion-reduce:transition-none"
    leave-to-class="translate-y-2 opacity-0"
  >
    <SaveBar
      v-if="dirty || saving"
      shortcut="meta+s"
      @save="onSaveShortcut"
    >
      {{ message }}
      <template #actions>
        <Button
          type="button"
          :label="copy.discard"
          variant="outline"
          size="medium"
          :disabled="saving"
          @click="discard"
        />
        <Button
          variant="primary"
          size="medium"
          :loading="saving"
          @click="save"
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
  <ConfirmDialog
    v-model:open="confirmOpen"
    variant="primary"
    :title="copy.confirmRewriteTitle(count)"
    :description="confirmDescription"
    :confirm-label="copy.save"
    size="small"
    @confirm="confirmSave"
  />
</template>
