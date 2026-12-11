<script setup lang="ts">
  import FieldError from '@aziontech/ui/field-error'
  import RadioGroup from '@aziontech/ui/radio-group-root'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import type { OnboardingFormPlan } from '../account-onboarding-form.vue'

  const props = defineProps<{
    plans: OnboardingFormPlan[]
    selected: string | undefined
    invalid: boolean
  }>()

  const emit = defineEmits<{ select: [value: string | undefined] }>()

  const options = computed(() =>
    props.plans.map(({ description, ...plan }) => ({ ...plan, summary: description }))
  )
</script>

<template>
  <fieldset class="m-0 flex min-w-0 flex-col gap-(--spacing-xs) border-0 p-0">
    <legend class="sr-only">Select your plan</legend>

    <RadioGroup
      :model-value="selected"
      variant="card"
      orientation="vertical"
      :options="options"
      aria-label="Plan"
      @update:model-value="emit('select', $event)"
    >
      <template #option="{ option }">
        <span class="flex min-w-0 flex-col gap-(--spacing-2xs) pe-28">
          <span class="text-body-sm text-(--text-default)">{{ option.label }}</span>
          <span class="text-body-xs text-(--text-muted)">{{ option.summary }}</span>
        </span>
      </template>
      <template #tag="{ option }">
        <span
          class="pointer-events-none absolute inset-y-0 end-(--spacing-sm) flex flex-col items-end justify-center gap-(--spacing-2xs)"
        >
          <Tag
            :label="option.name"
            :variant="option.variant"
            :severity="option.severity"
            size="small"
          />
          <span
            dir="auto"
            class="text-label-sm text-(--text-muted)"
            >{{ option.price }}</span
          >
        </span>
      </template>
    </RadioGroup>

    <FieldError v-if="invalid">Select a plan to continue.</FieldError>
  </fieldset>
</template>
