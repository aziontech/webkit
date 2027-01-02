<script setup lang="ts">
  import EmptyState from '@aziontech/ui/empty-state'
  import FieldError from '@aziontech/ui/field-error'
  import RadioGroup from '@aziontech/ui/radio-group-root'
  import Tag from '@aziontech/ui/tag'
  import { computed, useId } from 'vue'

  import { ONBOARDING_FORM_COPY, type OnboardingFormCopy } from './account-onboarding-form.onboarding-form-copy'
  import type { OnboardingFormPlan } from './account-onboarding-form.vue'

  export interface PlanStepProps {
    /** The plans to pick from. */
    plans: OnboardingFormPlan[]
    /** The plan picked, or the one whose upgrade drawer is open. */
    selected: string | undefined
    /** Continue was pressed with no plan. */
    invalid: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<OnboardingFormCopy>
  }

  const props = withDefaults(defineProps<PlanStepProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{ select: [value: string | undefined] }>()

  const copy = computed<OnboardingFormCopy>(() => ({ ...ONBOARDING_FORM_COPY, ...props.labels }))

  const errorId = useId()
  const options = computed(() =>
    props.plans.map(({ description, ...plan }) => ({ ...plan, summary: description }))
  )
</script>

<template>
  <fieldset class="m-0 flex min-w-0 flex-col gap-(--spacing-xs) border-0 p-0">
    <legend class="sr-only">{{ copy.planStepTitle }}</legend>

    <EmptyState
      v-if="!plans.length"
      size="medium"
      icon="az az-credit-card"
      :title="copy.noPlans"
      :description="copy.noPlansDescription"
    />
    <RadioGroup
      v-else
      :model-value="selected"
      variant="card"
      orientation="vertical"
      :options="options"
      :invalid="invalid"
      :aria-label="copy.planLabel"
      :aria-describedby="invalid ? errorId : undefined"
      @update:model-value="emit('select', $event)"
    >
      <template #option="{ option }">
        <span class="flex min-w-0 flex-col gap-(--spacing-2xs) pe-28">
          <span class="text-body-sm text-(--text-default)">{{ option.label }}</span>
          <span class="text-body-xs text-(--text-muted)">{{ option.summary }}</span>
        </span>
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

    <FieldError
      v-if="invalid"
      :id="errorId"
      >{{ copy.planRequired }}</FieldError
    >
  </fieldset>
</template>
