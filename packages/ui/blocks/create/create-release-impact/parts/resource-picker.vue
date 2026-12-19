<script setup lang="ts">
  import Field from '@aziontech/ui/field'
  import Select from '@aziontech/ui/select'
  import { computed, useId } from 'vue'

  import { RELEASE_IMPACT_COPY, type ReleaseImpactCopy } from '../lib/release-impact-copy'
  import type { ReleaseImpactResourceOption } from '../types'

  export interface ResourcePickerProps {
    /** The resources the release can start from. */
    options: ReleaseImpactResourceOption[]
    /** Locks the picker while the release deploys. */
    disabled?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ReleaseImpactCopy>
  }

  const props = withDefaults(defineProps<ResourcePickerProps>(), {
    disabled: false,
    labels: () => ({})
  })

  /** The resource the release starts from. */
  const resource = defineModel<string>({ required: true })

  const copy = computed<ReleaseImpactCopy>(() => ({ ...RELEASE_IMPACT_COPY, ...props.labels }))
  const triggerId = useId()

  const labelOf = (value: string) =>
    props.options.find((option) => option.value === value)?.label ?? ''
</script>

<template>
  <Field class="max-w-(--container-xs)">
    <Field.Label :for="triggerId">{{ copy.resource }}</Field.Label>
    <Select
      v-model="resource"
      :options="options"
      size="large"
      class="w-full"
      :placeholder="copy.selectResource"
      :disabled="disabled"
      :display-value="labelOf"
    >
      <Select.Trigger
        :id="triggerId"
        :aria-label="copy.resource"
      />
      <Select.Content />
    </Select>
  </Field>
</template>
