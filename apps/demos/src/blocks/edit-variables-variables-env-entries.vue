<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import { ref, useId, watch } from 'vue'

  import { closePastePanel } from './edit-variables.paste-report'
  import { useVariablesFormContext } from './edit-variables.use-variables-form'
  import { plural, type VariablesPair } from './edit-variables.variables-format'
  import EnvPastePanel from './edit-variables-env-paste-panel.vue'
  import VariablesEntries from './edit-variables-variables-entries.vue'

  export interface VariablesEnvEntriesProps {
    /** The drawer is open: the Paste .env panel opens on the seed text each time. */
    active?: boolean
    /** The text the Paste .env panel opens on. */
    seed?: string
  }

  const props = withDefaults(defineProps<VariablesEnvEntriesProps>(), { active: false, seed: '' })

  const form = useVariablesFormContext()
  const { view } = form

  const pasteId = useId()
  const pasteOpen = ref(false)
  const pasteText = ref('')
  const pasteStatus = ref('')
  const pasteToggleEl = ref<{ $el?: HTMLElement } | null>(null)

  watch(
    () => props.active,
    (isOpen) => {
      if (!isOpen) return
      pasteOpen.value = true
      pasteText.value = props.seed
      pasteStatus.value = ''
    },
    { immediate: true }
  )

  const onCancel = () => closePastePanel(pasteOpen, pasteToggleEl)
  const onApply = async (_event: MouseEvent, pairs: VariablesPair[]) => {
    if (!pairs.length) return
    form.mergePairs(pairs)
    pasteStatus.value = `${plural(pairs.length, 'variable', 'variables')} added from the pasted text.`
    pasteText.value = ''
    await onCancel()
  }
</script>

<template>
  <VariablesEntries>
    <template #toolbar>
      <Button
        ref="pasteToggleEl"
        label="Paste .env"
        icon="az az-clipboard"
        variant="outline"
        size="medium"
        :aria-expanded="pasteOpen"
        :aria-controls="pasteOpen ? `${pasteId}-panel` : undefined"
        :disabled="view !== 'Form'"
        @click="pasteOpen = !pasteOpen"
      />
    </template>
    <template #panel>
      <EnvPastePanel
        v-if="pasteOpen"
        :id="pasteId"
        v-model="pasteText"
        @apply="onApply"
        @cancel="onCancel"
      />
      <p
        class="sr-only"
        role="status"
        v-text="pasteStatus"
      />
    </template>
  </VariablesEntries>
</template>
