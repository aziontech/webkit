<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Field from '@aziontech/ui/field'
  import FieldDescription from '@aziontech/ui/field-description'
  import Input from '@aziontech/ui/input'
  import RadioGroup from '@aziontech/ui/radio-group-root'
  import { computed } from 'vue'

  import { ONBOARDING_FORM_COPY, type OnboardingFormCopy } from './account-onboarding-form.onboarding-form-copy'
  import { accentsOf } from './account-onboarding-form.onboarding-form-data'

  const props = withDefaults(
    defineProps<{
      submitted: boolean
      previewName: string
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<OnboardingFormCopy>
    }>(),
    { labels: () => ({}) }
  )

  const fullName = defineModel<string>('fullName', { required: true })
  const organizationName = defineModel<string>('organizationName', { required: true })
  const accent = defineModel<string>('accent', { required: true })

  const copy = computed<OnboardingFormCopy>(() => ({ ...ONBOARDING_FORM_COPY, ...props.labels }))
  const accents = computed(() => accentsOf(copy.value))
</script>

<template>
  <fieldset class="m-0 flex min-w-0 flex-col gap-(--spacing-lg) border-0 p-0">
    <legend class="sr-only">{{ copy.organizationStepTitle }}</legend>

    <div>
      <div class="flex flex-col gap-(--spacing-lg)">
        <Field
          required
          :invalid="submitted && !fullName.trim()"
        >
          <Field.Label>{{ copy.fullName }}</Field.Label>
          <Input
            v-model="fullName"
            name="fullName"
            size="large"
            :placeholder="copy.fullNamePlaceholder"
            autocomplete="name"
          />
          <Field.Description>{{
            submitted && !fullName.trim() ? copy.required : copy.fullNameHint
          }}</Field.Description>
        </Field>

        <Field
          required
          :invalid="submitted && !organizationName.trim()"
        >
          <Field.Label>{{ copy.organizationName }}</Field.Label>
          <Input
            v-model="organizationName"
            name="organizationName"
            size="large"
            :placeholder="copy.organizationNamePlaceholder"
          />
          <Field.Description>{{
            submitted && !organizationName.trim() ? copy.required : copy.organizationNameHint
          }}</Field.Description>
        </Field>

        <fieldset class="m-0 flex min-w-0 flex-col gap-(--spacing-xs) border-0 p-0">
          <Field.Legend type="label">{{ copy.organizationMark }}</Field.Legend>
          <div
            class="w-full [&>[role=radiogroup]]:grid! [&>[role=radiogroup]]:grid-cols-3! sm:[&>[role=radiogroup]]:grid-cols-4!"
          >
            <RadioGroup
              v-model="accent"
              variant="card"
              orientation="horizontal"
              :options="accents"
              :aria-label="copy.organizationMark"
              class="w-full"
            >
              <template #option="{ option }">
                <span class="flex flex-col items-center gap-(--spacing-xs)">
                  <Avatar
                    :label="previewName"
                    :alt="option.label"
                    :colors="option.colors"
                    pattern="marble"
                    size="medium"
                    variant="square"
                  />
                  <span class="text-body-xs text-(--text-muted)">{{ option.label }}</span>
                </span>
              </template>
            </RadioGroup>
          </div>
          <FieldDescription>{{ copy.organizationMarkHint }}</FieldDescription>
        </fieldset>
      </div>
    </div>
  </fieldset>
</template>
