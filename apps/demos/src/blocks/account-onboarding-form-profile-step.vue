<script setup lang="ts">
  import Field from '@aziontech/ui/field'
  import FieldError from '@aziontech/ui/field-error'
  import RadioGroup from '@aziontech/ui/radio-group-root'
  import Switch from '@aziontech/ui/switch'
  import { computed, useId } from 'vue'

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
  const usageErrorId = useId()
  const roleErrorId = useId()
  const usageMissing = computed(() => props.submitted && !usage.value)
  const roleMissing = computed(() => props.submitted && !role.value)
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
              :invalid="usageMissing"
              :aria-label="copy.usageQuestion"
              :aria-describedby="usageMissing ? usageErrorId : undefined"
            />
          </div>
          <FieldError
            v-if="usageMissing"
            :id="usageErrorId"
            >{{ copy.selectOne }}</FieldError
          >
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
              :invalid="roleMissing"
              :aria-label="copy.roleQuestion"
              :aria-describedby="roleMissing ? roleErrorId : undefined"
            />
          </div>
          <FieldError
            v-if="roleMissing"
            :id="roleErrorId"
            >{{ copy.selectOne }}</FieldError
          >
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
