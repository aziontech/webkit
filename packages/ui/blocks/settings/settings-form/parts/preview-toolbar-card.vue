<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import Link from '@aziontech/ui/link'
  import Select from '@aziontech/ui/select'
  import { computed, reactive } from 'vue'

  import { useCardSave } from '../composables/use-card-save'
  import { FORM_COPY, type FormCopy } from '../form-copy'

  /** The saved Preview Toolbar card, and the values its Save sends. */
  export interface PreviewToolbarValues {
    /** Toolbar setting for pre-production deployments. */
    preprod: string
    /** Toolbar setting for production deployments. */
    prod: string
  }

  export interface PreviewToolbarCardProps {
    /** The saved values; Save stays disabled until the card differs from them. */
    values?: PreviewToolbarValues
    /** Unsaved edits the card opens with, so it starts dirty. */
    defaultDraft?: Partial<PreviewToolbarValues>
    /** The save of this card is in flight: its fields lock and its Save spins. */
    loading?: boolean
    /** Why the save failed, shown in the error toast with Try again; the edits are kept. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<FormCopy>
  }

  const props = withDefaults(defineProps<PreviewToolbarCardProps>(), {
    values: () => ({ preprod: 'default', prod: 'default' }),
    defaultDraft: () => ({}),
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{ submit: [event: Event, values: PreviewToolbarValues] }>()

  const toolbar = reactive<PreviewToolbarValues>({ ...props.values, ...props.defaultDraft })

  const copy = computed<FormCopy>(() => ({ ...FORM_COPY, ...props.labels }))

  const { dirty, submitting, submit } = useCardSave({
    id: 'preview-toolbar',
    values: toolbar,
    saved: () => props.values,
    loading: () => props.loading,
    error: () => props.error,
    savedMessage: () => copy.value.previewToolbarSaved,
    failedMessage: () => copy.value.previewToolbarNotSaved,
    retryLabel: () => copy.value.retry,
    onSubmit: (event, values) => emit('submit', event, values)
  })

  const toolbarOptions = computed(() => [
    { label: copy.value.toolbarTeamDefault, value: 'default' },
    { label: copy.value.toolbarEnabled, value: 'enabled' },
    { label: copy.value.toolbarDisabled, value: 'disabled' }
  ])
  const toolbarLabel = (value: string) =>
    toolbarOptions.value.find((option) => option.value === value)?.label ?? ''
</script>

<template>
  <form
    class="layout-section-start"
    :aria-label="copy.previewToolbar"
    novalidate
    @submit.prevent="submit"
  >
    <Card :title="copy.previewToolbar">
      <template #default>
        <fieldset
          class="m-0 flex min-w-0 flex-col gap-(--spacing-lg) border-0 p-0"
          :disabled="submitting"
        >
          <legend class="sr-only">{{ copy.previewToolbar }}</legend>

          <Alert
            severity="info"
            :label="copy.previewToolbarNote"
          />

          <div class="grid grid-cols-1 gap-(--spacing-lg) sm:grid-cols-2">
            <Field>
              <Field.Label for="tb-preprod">{{ copy.preproductionDeployments }}</Field.Label>
              <Select
                :options="toolbarOptions"
                v-model="toolbar.preprod"
                size="large"
                :disabled="submitting"
                :display-value="toolbarLabel"
              >
                <Select.Trigger id="tb-preprod" />
                <Select.Content />
              </Select>
            </Field>
            <Field>
              <Field.Label for="tb-prod">{{ copy.productionDeployments }}</Field.Label>
              <Select
                :options="toolbarOptions"
                v-model="toolbar.prod"
                size="large"
                :disabled="submitting"
                :display-value="toolbarLabel"
              >
                <Select.Trigger id="tb-prod" />
                <Select.Content />
              </Select>
            </Field>
          </div>
        </fieldset>
      </template>
      <template #footer>
        <div class="flex w-full items-center justify-between gap-(--spacing-sm)">
          <Link
            href="https://example.com/docs/preview-toolbar"
            :label="copy.previewToolbarLearnMore"
            size="medium"
          />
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
