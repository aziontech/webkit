<script setup lang="ts">
  import FieldDescription from '@aziontech/ui/field-description'
  import FieldError from '@aziontech/ui/field-error'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { useVariablesFormContext } from './edit-variables.use-variables-form'
  import { VARIABLES_COPY, type VariablesCopy } from './edit-variables.variables-copy'
  import { envPasteReport, type VariablesPair } from './edit-variables.variables-format'
  import PastePanel from './edit-variables-paste-panel.vue'

  export interface EnvPastePanelProps {
    /** The id of the text field. */
    id: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VariablesCopy>
  }

  const props = withDefaults(defineProps<EnvPastePanelProps>(), { labels: () => ({}) })

  const text = defineModel<string>({ default: '' })

  const emit = defineEmits<{
    apply: [event: MouseEvent, pairs: VariablesPair[]]
    cancel: [event: MouseEvent]
  }>()

  const { filledEntries } = useVariablesFormContext()
  const copy = computed<VariablesCopy>(() => ({ ...VARIABLES_COPY, ...props.labels }))
  const { formatList } = useLocale()
  const lineList = (lines: number[]) =>
    copy.value.lineList(lines.length, formatList(lines.map(String)))

  const report = computed(() =>
    envPasteReport(
      text.value,
      filledEntries.value.map((entry) => entry.key.trim())
    )
  )
  const found = computed(() => copy.value.variablesCount(report.value.pairs.length))
</script>

<template>
  <PastePanel
    :id="id"
    v-model="text"
    :label="copy.pasteEnvLabel"
    :rows="6"
    monospace
    :invalid="report.invalidLines.length > 0"
    :apply-label="copy.addFound(found)"
    apply-testid="paste-env-apply"
    :apply-disabled="!report.pairs.length"
    data-testid="paste-env-panel"
    :labels="labels"
    @apply="(event) => emit('apply', event, report.pairs)"
    @cancel="(event) => emit('cancel', event)"
  >
    <template #report>
      <FieldError
        v-if="report.invalidLines.length"
        key="invalid"
        >{{ copy.envInvalid(lineList(report.invalidLines)) }}</FieldError
      >
      <FieldDescription
        v-if="report.repeated.length"
        key="repeated"
        >{{ copy.envRepeated(report.repeated.join(', ')) }}</FieldDescription
      >
      <FieldDescription
        v-if="report.replaced.length"
        key="replaced"
        >{{ copy.envReplaced(report.replaced.join(', ')) }}</FieldDescription
      >
      <FieldDescription key="found">{{ copy.envFound(found) }}</FieldDescription>
    </template>
  </PastePanel>
</template>
