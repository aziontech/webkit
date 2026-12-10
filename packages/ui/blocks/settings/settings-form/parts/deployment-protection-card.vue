<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import Select from '@aziontech/ui/select'
  import Switch from '@aziontech/ui/switch'
  import { computed, reactive } from 'vue'

  import { useCardSave } from '../composables/use-card-save'
  import { FORM_COPY, type FormCopy } from '../form-copy'

  /** The saved Deployment Protection card, and the values its Save sends. */
  export interface DeploymentProtectionValues {
    /** Authentication level option value. */
    level: string
    /** Bypass protection with a generated link. */
    shareableLinks: boolean
  }

  export interface DeploymentProtectionCardProps {
    /** The saved values; Save stays disabled until the card differs from them. */
    values?: DeploymentProtectionValues
    /** Unsaved edits the card opens with, so it starts dirty. */
    defaultDraft?: Partial<DeploymentProtectionValues>
    /** The save of this card is in flight: its fields lock and its Save spins. */
    loading?: boolean
    /** Why the save failed, shown in the error toast with Retry; the edits are kept. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<FormCopy>
  }

  const props = withDefaults(defineProps<DeploymentProtectionCardProps>(), {
    values: () => ({ level: 'standard', shareableLinks: true }),
    defaultDraft: () => ({}),
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{ submit: [event: Event, values: DeploymentProtectionValues] }>()

  const protection = reactive<DeploymentProtectionValues>({
    ...props.values,
    ...props.defaultDraft
  })

  const copy = computed<FormCopy>(() => ({ ...FORM_COPY, ...props.labels }))

  const { dirty, submitting, submit } = useCardSave({
    id: 'deployment-protection',
    values: protection,
    saved: () => props.values,
    loading: () => props.loading,
    error: () => props.error,
    savedMessage: () => copy.value.deploymentProtectionSaved,
    failedMessage: () => copy.value.deploymentProtectionNotSaved,
    retryLabel: () => copy.value.retry,
    onSubmit: (event, values) => emit('submit', event, values)
  })

  const protectionOptions = computed(() => [
    { label: copy.value.protectionStandard, value: 'standard' },
    { label: copy.value.protectionPreview, value: 'preview' },
    { label: copy.value.protectionAll, value: 'all' }
  ])
  const protectionLabel = (value: string) =>
    protectionOptions.value.find((option) => option.value === value)?.label ?? ''
</script>

<template>
  <form
    class="layout-section-start"
    :aria-label="copy.deploymentProtection"
    novalidate
    @submit.prevent="submit"
  >
    <Card :title="copy.deploymentProtection">
      <template #default>
        <fieldset
          class="m-0 flex min-w-0 flex-col gap-(--spacing-lg) border-0 p-0"
          :disabled="submitting"
        >
          <legend class="sr-only">{{ copy.deploymentProtection }}</legend>

          <Alert
            severity="info"
            :label="copy.deploymentProtectionNote"
          />

          <Field>
            <Field.Label for="dp-level">{{ copy.authentication }}</Field.Label>
            <div class="sm:max-w-(--container-sm)">
              <Select
                :options="protectionOptions"
                v-model="protection.level"
                size="large"
                :disabled="submitting"
                :display-value="protectionLabel"
              >
                <Select.Trigger id="dp-level" />
                <Select.Content />
              </Select>
            </div>
          </Field>

          <Field orientation="horizontal">
            <Field.Content>
              <Field.Label>{{ copy.shareableLinks }}</Field.Label>
              <p class="text-body-sm text-(--text-muted)">{{ copy.shareableLinksDescription }}</p>
            </Field.Content>
            <Switch
              v-model="protection.shareableLinks"
              :disabled="submitting"
            />
          </Field>
        </fieldset>
      </template>
      <template #footer>
        <div class="flex w-full items-center justify-end gap-(--spacing-sm)">
          <Button
            :label="copy.save"
            variant="secondary"
            size="medium"
            type="submit"
            :loading="submitting"
            :disabled="!dirty"
          />
        </div>
      </template>
    </Card>
  </form>
</template>
