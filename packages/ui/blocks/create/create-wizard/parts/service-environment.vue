<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import FieldDescription from '@aziontech/ui/field-description'
  import RadioGroup from '@aziontech/ui/radio-group-root'
  import Select from '@aziontech/ui/select'
  import { computed } from 'vue'

  import { labelFor, type ServiceWizardForm } from '../lib/service-wizard'
  import { WIZARD_COPY, type WizardCopy } from '../lib/wizard-copy'
  import { certificates, environments } from '../sample'

  export interface ServiceEnvironmentProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<WizardCopy>
  }

  const props = withDefaults(defineProps<ServiceEnvironmentProps>(), { labels: () => ({}) })

  /** The domain and deployment answers. */
  const form = defineModel<ServiceWizardForm>('form', { required: true })

  const copy = computed<WizardCopy>(() => ({ ...WIZARD_COPY, ...props.labels }))
</script>

<template>
  <div class="mt-(--layout-section-gap)">
    <Card :title="copy.environmentCertificate">
      <template #default>
        <div class="flex flex-col gap-(--spacing-lg)">
          <fieldset
            class="m-0 flex w-full min-w-0 flex-col gap-(--spacing-xs) border-0 p-0"
            aria-labelledby="environment-label"
          >
            <Field.Legend
              id="environment-label"
              type="label"
              :hint="copy.environmentHint"
            >
              {{ copy.environment }}
            </Field.Legend>
            <RadioGroup
              v-model="form.environment"
              variant="card"
              orientation="horizontal"
              :options="environments"
              aria-labelledby="environment-label"
              aria-describedby="environment-helper"
            />
            <FieldDescription id="environment-helper">
              {{ copy.environmentHelper }}
            </FieldDescription>
          </fieldset>

          <div class="grid grid-cols-1 gap-(--spacing-lg) sm:grid-cols-2">
            <Field>
              <div class="flex min-w-0 items-center justify-between gap-(--spacing-xs)">
                <Field.Label
                  for="certificate"
                  :hint="copy.certificateHint"
                  >{{ copy.certificate }}</Field.Label
                >
              </div>
              <Select
                :options="certificates"
                v-model="form.certificate"
                size="large"
                class="w-full"
                :display-value="labelFor(certificates)"
              >
                <Select.Trigger
                  id="certificate"
                  :aria-label="copy.certificate"
                />
                <Select.Content />
              </Select>
            </Field>
          </div>
        </div>
      </template>
    </Card>
  </div>
</template>
