<script setup lang="ts">
  import Field from '@aziontech/ui/field'
  import Select from '@aziontech/ui/select'
  import { computed } from 'vue'

  import { DEPLOY_TEMPLATE_COPY, type DeployTemplateCopy } from './create-deploy-template.deploy-template-copy'
  import { samplePresets } from './create-deploy-template.sample'
  import type { DeployTemplateLabels } from './create-deploy-template.vue'

  export interface BuildPresetFieldProps {
    /** The preset found in the project; empty when nothing in it names a framework. */
    detectedPreset?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: DeployTemplateLabels
  }

  const props = withDefaults(defineProps<BuildPresetFieldProps>(), {
    detectedPreset: '',
    labels: () => ({})
  })

  const copy = computed<DeployTemplateCopy>(() => ({ ...DEPLOY_TEMPLATE_COPY, ...props.labels }))

  const preset = defineModel<string>({ default: '' })

  const helper = computed(() => {
    if (!preset.value) return copy.value.presetNone
    if (preset.value === props.detectedPreset) return copy.value.presetDetected
    return copy.value.presetPicked
  })
</script>

<template>
  <Field>
    <Field.Label>{{ copy.presetLabel }}</Field.Label>
    <Select
      :options="samplePresets"
      v-model="preset"
      size="large"
      :placeholder="copy.presetPlaceholder"
    >
      <Select.Trigger />
      <Select.Content />
    </Select>
    <Field.Description>{{ helper }}</Field.Description>
  </Field>
</template>
