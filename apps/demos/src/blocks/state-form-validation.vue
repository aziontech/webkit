<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Kbd from '@aziontech/ui/kbd'
  import PageHeader from '@aziontech/ui/page-header'
  import Select from '@aziontech/ui/select'
  import Skeleton from '@aziontech/ui/skeleton'
  import Textarea from '@aziontech/ui/textarea'
  import { toast } from '@aziontech/ui/toast'
  import { useEntryFocus } from '@aziontech/ui/use-entry-focus'
  import { useEscapeToCancel } from '@aziontech/ui/use-escape-to-cancel'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue'

  import { FORM_VALIDATION_COPY, type FormValidationCopy } from './state-form-validation.form-validation-copy'

  /** A field of the Create variable form. */
  export type FormValidationField = 'key' | 'value' | 'environment' | 'description'

  /** The entries of the form, and the values a submit sends. */
  export interface FormValidationValues {
    /** The variable name, uppercase letters, digits and underscores. */
    key: string
    /** The value services read at runtime. */
    value: string
    /** Environment option value. */
    environment: string
    /** Optional note, up to 200 characters. */
    description: string
  }

  /** The variable a request created, named in the success toast. */
  export interface FormValidationSaved {
    /** The key of the new variable. */
    key: string
    /** Where it is available. */
    environment: string
  }

  export type FormValidationLabels = Partial<FormValidationCopy>

  export interface FormValidationProps {
    /** The form's data is still arriving: Skeleton rows stand in for the fields and Create is disabled. */
    loading?: boolean
    /** The create request is in flight: Create spins and the fields and Cancel are disabled. */
    submitting?: boolean
    /** Why the request failed when no field owns it, shown in the error toast with Try again; the entries are kept. */
    error?: string
    /** A key the server reported as already in use: Key turns invalid and the danger Alert opens above the fields. */
    takenKey?: string
    /** The variable the request created: the success toast names it and the form is cleared. */
    saved?: FormValidationSaved
    /** Entries the form opens with, such as a kept draft. */
    defaultValues?: Partial<FormValidationValues>
    /** Opens with the validation messages shown, as after a press on Create. */
    defaultSubmitted?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: FormValidationLabels
  }

  const props = withDefaults(defineProps<FormValidationProps>(), {
    loading: false,
    submitting: false,
    error: '',
    takenKey: '',
    saved: undefined,
    defaultValues: () => ({}),
    defaultSubmitted: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event, values: FormValidationValues]
    cancel: [event: MouseEvent | KeyboardEvent]
  }>()

  const KEY_PATTERN = /^[A-Z][A-Z0-9_]*$/
  const DESCRIPTION_LIMIT = 200
  const RESULT_TOAST = 'create-variable-result'
  const copy = computed<FormValidationCopy>(() => ({ ...FORM_VALIDATION_COPY, ...props.labels }))
  const environments = computed(() => [
    { value: 'Production', label: copy.value.production },
    { value: 'Preview', label: copy.value.preview }
  ])
  const fields: FormValidationField[] = ['key', 'value', 'environment', 'description']
  const loadingHints = computed(() => [
    copy.value.keyDescription,
    copy.value.valueDescription,
    copy.value.environmentDescription,
    copy.value.descriptionHint(DESCRIPTION_LIMIT)
  ])
  const fieldIds = Object.fromEntries(
    fields.map((field) => [field, `variable-${field}`])
  ) as Record<FormValidationField, string>
  const empty = (): FormValidationValues => ({
    key: '',
    value: '',
    environment: '',
    description: ''
  })

  const form = reactive<FormValidationValues>({ ...empty(), ...props.defaultValues })
  const submitted = ref(props.defaultSubmitted)

  const errors = computed<Record<FormValidationField, string>>(() => ({
    key: !form.key
      ? copy.value.required
      : !KEY_PATTERN.test(form.key)
        ? copy.value.keyPattern
        : form.key === props.takenKey
          ? copy.value.keyTaken(form.key)
          : '',
    value: form.value ? '' : copy.value.required,
    environment: form.environment ? '' : copy.value.environmentRequired,
    description:
      form.description.length > DESCRIPTION_LIMIT
        ? copy.value.descriptionTooLong(DESCRIPTION_LIMIT)
        : ''
  }))

  const conflict = computed(
    () => submitted.value && Boolean(form.key) && form.key === props.takenKey
  )
  const busy = computed(() => props.loading || props.submitting)
  const message = (field: FormValidationField) => (submitted.value ? errors.value[field] : '')

  const focusField = async (field: FormValidationField) => {
    await nextTick()
    document.getElementById(fieldIds[field])?.focus()
  }

  const keyEl = ref<InstanceType<typeof Input> | null>(null)
  const openingFocus = ref(true)
  const { focusUnlessTouch } = useEntryFocus()

  watch(
    keyEl,
    (el) => {
      if (!el || !openingFocus.value) return
      openingFocus.value = false
      const firstError = submitted.value ? fields.find((field) => errors.value[field]) : undefined
      focusUnlessTouch(() => {
        if (firstError && firstError !== 'key') focusField(firstError)
        else el.focus()
      })
    },
    { flush: 'post' }
  )

  const onCancel = (event: MouseEvent | KeyboardEvent) => emit('cancel', event)

  useEscapeToCancel(onCancel, { enabled: () => !busy.value })

  const submit = (event: Event) => {
    if (busy.value) return
    submitted.value = true
    const firstError = fields.find((field) => errors.value[field])
    if (firstError) {
      focusField(firstError)
      return
    }
    toast.dismiss(RESULT_TOAST)
    emit('submit', event, { ...form })
  }

  const reportFailure = () =>
    toast.error(copy.value.failedTitle, {
      id: RESULT_TOAST,
      description: props.error,
      action: { label: copy.value.retry, onClick: (event: MouseEvent) => submit(event) }
    })

  const reportSaved = (variable: FormValidationSaved) => {
    Object.assign(form, empty())
    submitted.value = false
    toast.success(copy.value.savedTitle(variable.key), {
      id: RESULT_TOAST,
      description: copy.value.savedDescription(variable.environment)
    })
  }

  onMounted(() => {
    if (props.error) reportFailure()
    if (props.saved) reportSaved(props.saved)
  })

  watch(
    () => props.error,
    (next) => {
      if (next) reportFailure()
    }
  )

  watch(
    () => props.saved,
    (next) => {
      if (next) reportSaved(next)
    }
  )

  watch(
    () => props.takenKey,
    (next) => {
      if (next && !props.submitting) focusField('key')
    }
  )

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const formEl = ref<HTMLFormElement | null>(null)

  useShortcuts({
    keys: 'meta+enter',
    label: copy.value.shortcutLabel,
    group: copy.value.shortcutGroup,
    element: formEl,
    when: () => !busy.value,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <div data-block="state/state-form-validation">
    <form
      ref="formEl"
      class="layout-column-form-single layout-boundary flex min-w-0 flex-col"
      aria-labelledby="create-variable-title"
      novalidate
      :aria-busy="busy"
      @submit.prevent="submit"
    >
      <PageHeader
        :title="copy.title"
        :description="copy.description"
        size="small"
        title-id="create-variable-title"
      />

      <div class="layout-section-start flex flex-col gap-(--spacing-md)">
        <Transition
          mode="out-in"
          enter-active-class="animate-content-enter motion-reduce:animate-none"
        >
          <div
            v-if="loading"
            class="flex flex-col gap-(--spacing-md)"
            role="status"
            :aria-label="copy.loadingForm"
          >
            <div
              v-for="(hint, index) in loadingHints"
              :key="index"
              class="flex flex-col gap-(--spacing-xs)"
            >
              <div class="flex h-lh items-center text-label-sm">
                <Skeleton
                  width="var(--size-24)"
                  height="var(--size-3)"
                />
              </div>
              <Skeleton
                :height="index === loadingHints.length - 1 ? 'var(--size-20)' : 'var(--size-8)'"
              />
              <div
                class="relative text-label-sm"
                aria-hidden="true"
              >
                <span class="invisible">{{ hint }}</span>
                <div class="absolute inset-x-0 top-0 flex h-lh items-center">
                  <Skeleton
                    width="60%"
                    height="var(--size-3)"
                  />
                </div>
              </div>
            </div>
          </div>

          <div
            v-else
            class="flex flex-col gap-(--spacing-md)"
          >
            <Alert
              v-if="conflict"
              severity="danger"
              :label="copy.conflict(form.key)"
            />
            <Field
              required
              :invalid="Boolean(message('key'))"
              :disabled="busy"
            >
              <Field.Label :for="fieldIds.key">{{ copy.keyLabel }}</Field.Label>
              <Input
                :id="fieldIds.key"
                ref="keyEl"
                v-model="form.key"
                name="key"
              />
              <Field.Description>{{ copy.keyDescription }}</Field.Description>
              <Field.Error v-if="message('key')">{{ message('key') }}</Field.Error>
            </Field>
            <Field
              required
              :invalid="Boolean(message('value'))"
              :disabled="busy"
            >
              <Field.Label :for="fieldIds.value">{{ copy.valueLabel }}</Field.Label>
              <Input
                :id="fieldIds.value"
                v-model="form.value"
                name="value"
              />
              <Field.Description>{{ copy.valueDescription }}</Field.Description>
              <Field.Error v-if="message('value')">{{ message('value') }}</Field.Error>
            </Field>
            <Field
              required
              :invalid="Boolean(message('environment'))"
              :disabled="busy"
            >
              <Field.Label :for="fieldIds.environment">{{ copy.environmentLabel }}</Field.Label>
              <Select
                :options="environments"
                v-model="form.environment"
                :placeholder="copy.environmentPlaceholder"
              >
                <Select.Trigger :id="fieldIds.environment" />
                <Select.Content />
              </Select>
              <Field.Description>{{ copy.environmentDescription }}</Field.Description>
              <Field.Error v-if="message('environment')">{{ message('environment') }}</Field.Error>
            </Field>
            <Field
              :invalid="Boolean(message('description'))"
              :disabled="busy"
            >
              <Field.Label :for="fieldIds.description">{{ copy.descriptionLabel }}</Field.Label>
              <Textarea
                :id="fieldIds.description"
                v-model="form.description"
                name="description"
              />
              <Field.Description>{{ copy.descriptionHint(DESCRIPTION_LIMIT) }}</Field.Description>
              <Field.Error v-if="message('description')">{{ message('description') }}</Field.Error>
            </Field>
          </div>
        </Transition>
      </div>

      <div class="layout-section-start flex flex-col gap-(--spacing-sm) md:flex-row md:justify-end">
        <div class="w-full md:w-fit">
          <Button
            class="w-full"
            :label="copy.cancel"
            variant="outline"
            size="medium"
            :disabled="busy"
            @click="onCancel"
          />
        </div>
        <div class="w-full md:w-fit">
          <Button
            class="w-full"
            type="submit"
            variant="primary"
            size="medium"
            :disabled="loading"
            :loading="submitting"
            :aria-keyshortcuts="
              shortcutsEnabled && !loading ? toAriaKeyshortcuts('meta+enter') : undefined
            "
          >
            {{ copy.create }}
            <Kbd
              v-if="!loading"
              meta
              key-name="enter"
              size="small"
              aria-hidden="true"
            />
          </Button>
        </div>
      </div>
    </form>
  </div>
</template>
