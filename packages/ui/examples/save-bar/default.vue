<script setup>
  import Button from '@aziontech/ui/button'
  import Kbd from '@aziontech/ui/kbd'
  import SaveBar from '@aziontech/ui/save-bar'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { ref } from 'vue'

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const dirty = ref(true)
  const saving = ref(false)

  const save = () => {
    if (saving.value) return
    saving.value = true
    setTimeout(() => {
      saving.value = false
      dirty.value = false
    }, 1200)
  }
</script>

<template>
  <div class="relative flex h-64 flex-col overflow-auto">
    <div class="layout-boundary-inline flex-1 py-(--spacing-lg) text-body-sm text-(--text-muted)">
      The settings form scrolls under the bar.
      <Button
        v-if="!dirty"
        type="button"
        label="Change a setting"
        variant="outline"
        size="small"
        class="mt-(--spacing-sm)"
        @click="dirty = true"
      />
    </div>
    <SaveBar
      v-if="dirty"
      shortcut="meta+s"
      @save="save"
    >
      You have unsaved changes.
      <template #actions>
        <Button
          type="button"
          label="Discard"
          variant="outline"
          size="medium"
          :disabled="saving"
          @click="dirty = false"
        />
        <Button
          variant="primary"
          size="medium"
          :aria-keyshortcuts="shortcutsEnabled ? 'Meta+S Control+S' : undefined"
          :loading="saving"
          @click="save"
        >
          Save
          <span
            v-if="shortcutsEnabled"
            class="inline-flex pointer-coarse:hidden"
          >
            <Kbd
              meta
              size="small"
              aria-hidden="true"
              >S</Kbd
            >
          </span>
        </Button>
      </template>
    </SaveBar>
  </div>
</template>
