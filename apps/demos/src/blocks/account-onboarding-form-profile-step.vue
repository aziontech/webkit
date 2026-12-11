<script setup lang="ts">
  import Field from '@aziontech/ui/field'
  import FieldError from '@aziontech/ui/field-error'
  import RadioGroup from '@aziontech/ui/radio-group-root'
  import Switch from '@aziontech/ui/switch'
  import { computed } from 'vue'

  import { ONBOARDING_FORM_COPY, type OnboardingFormCopy } from './account-onboarding-form.onboarding-form-copy'
  import { roleOptionsOf, usageOptionsOf } from './account-onboarding-form.onboarding-form-data'

  const props = withDefaults(
    defineProps<{
      submitted: boolean
      creating: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<OnboardingFormCopy>
    }>(),
    { labels: () => ({}) }
  )

  const usage = defineModel<string | undefined>('usage', { required: true })
  const role = defineModel<string | undefined>('role', { required: true })
  const session = defineModel<boolean>('session', { required: true })

  const copy = computed<OnboardingFormCopy>(() => ({ ...ONBOARDING_FORM_COPY, ...props.labels }))
  const usageOptions = computed(() => usageOptionsOf(copy.value))
  const roleOptions = computed(() => roleOptionsOf(copy.value))
</script>

<template>
  <fieldset
    class="m-0 flex min-w-0 flex-col gap-(--spacing-lg) border-0 p-0"
    :disabled="creating"
  >
    <legend class="sr-only">{{ copy.profileStepTitle }}</legend>

    <div>
      <div class="flex flex-col gap-(--spacing-lg)">
        <fieldset class="m-0 flex min-w-0 flex-col gap-(--spacing-xs) border-0 p-0">
          <Field.Legend type="label">{{ copy.usageQuestion }}</Field.Legend>
          <div class="w-full [&>[role=radiogroup]]:grid! [&>[role=radiogroup]]:grid-cols-3!">
            <RadioGroup
              v-model="usage"
              variant="card"
              orientation="horizontal"
              :options="usageOptions"
              :aria-label="copy.usageQuestion"
            />
          </div>
          <FieldError v-if="submitted && !usage">{{ copy.selectOne }}</FieldError>
        </fieldset>

        <fieldset class="m-0 flex min-w-0 flex-col gap-(--spacing-xs) border-0 p-0">
          <Field.Legend type="label">{{ copy.roleQuestion }}</Field.Legend>
          <div
            class="w-full [&>[role=radiogroup]]:grid! [&>[role=radiogroup]]:grid-cols-2! sm:[&>[role=radiogroup]]:grid-cols-3!"
          >
            <RadioGroup
              v-model="role"
              variant="card"
              orientation="horizontal"
              :options="roleOptions"
              :aria-label="copy.roleQuestion"
            />
          </div>
          <FieldError v-if="submitted && !role">{{ copy.selectOne }}</FieldError>
        </fieldset>

        <Field.Label>
          <Field orientation="horizontal">
            <Switch v-model="session" />
            <Field.Content>
              <Field.Title>{{ copy.sessionTitle }}</Field.Title>
              <Field.Description>{{ copy.sessionDescription }}</Field.Description>
            </Field.Content>
          </Field>
        </Field.Label>
      </div>
    </div>
  </fieldset>
</template>
