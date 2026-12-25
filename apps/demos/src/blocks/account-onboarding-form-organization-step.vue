<script setup lang="ts">
  import ColorSwatchPicker from '@aziontech/ui/color-swatch-picker'
  import Field from '@aziontech/ui/field'
  import FieldDescription from '@aziontech/ui/field-description'
  import Input from '@aziontech/ui/input'
  import { computed } from 'vue'

  import { ONBOARDING_FORM_COPY, type OnboardingFormCopy } from './account-onboarding-form.onboarding-form-copy'
  import { accentsOf } from './account-onboarding-form.onboarding-form-data'

  export interface OrganizationStepProps {
    /** Continue was pressed: empty fields show their error. */
    submitted: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<OnboardingFormCopy>
  }

  const props = withDefaults(defineProps<OrganizationStepProps>(), {
    labels: () => ({})
  })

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
          <ColorSwatchPicker
            v-model="accent"
            name="accent"
            :options="accents"
            :aria-label="copy.organizationMark"
          />
          <FieldDescription>{{ copy.organizationMarkHint }}</FieldDescription>
        </fieldset>
      </div>
    </div>
  </fieldset>
</template>
