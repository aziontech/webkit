<script setup lang="ts">
  import Field from '@aziontech/ui/field'
  import Select from '@aziontech/ui/select'

  import type { ReleaseImpactResourceOption } from '../types'

  export interface ResourcePickerProps {
    /** The resources the release can start from. */
    options: ReleaseImpactResourceOption[]
    /** Locks the picker while the release deploys. */
    disabled?: boolean
  }

  const props = withDefaults(defineProps<ResourcePickerProps>(), { disabled: false })

  /** The resource the release starts from. */
  const resource = defineModel<string>({ required: true })

  const labelOf = (value: string) =>
    props.options.find((option) => option.value === value)?.label ?? ''
</script>

<template>
  <Field class="max-w-(--container-xs)">
    <Field.Label for="release-impact-resource">Resource</Field.Label>
    <Select
      v-model="resource"
      :options="options"
      size="large"
      class="w-full"
      placeholder="Select a resource"
      :disabled="disabled"
      :display-value="labelOf"
    >
      <Select.Trigger
        id="release-impact-resource"
        aria-label="Resource"
      />
      <Select.Content />
    </Select>
  </Field>
</template>
