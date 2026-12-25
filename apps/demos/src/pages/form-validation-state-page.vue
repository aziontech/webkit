<script setup lang="ts">
  import { computed, onBeforeUnmount, ref } from 'vue'
  import { useRouter } from 'vue-router'

  import StateFormValidation, {
    type FormValidationSaved,
    type FormValidationValues
  } from '../blocks/state-form-validation.vue'
  import { useDemoState } from '../lib/demo-state'

  const router = useRouter()
  const submitting = ref(false)
  const { state, clear } = useDemoState()
  const loading = computed(() => state.value === 'loading')
  const error = computed(() =>
    state.value === 'error' && !submitting.value ? 'The server did not answer.' : ''
  )
  const keptEntries: Partial<FormValidationValues> =
    state.value === 'error'
      ? { key: 'API_TOKEN', value: 'sample-value', environment: 'Preview' }
      : {}

  const saved = ref<FormValidationSaved>()
  let saveTimer: ReturnType<typeof setTimeout> | undefined

  const onSubmit = (_event: Event, values: FormValidationValues) => {
    submitting.value = true
    if (state.value) clear()
    clearTimeout(saveTimer)
    saveTimer = setTimeout(() => {
      submitting.value = false
      saved.value = { key: values.key, environment: values.environment }
    }, 900)
  }

  onBeforeUnmount(() => clearTimeout(saveTimer))
</script>

<template>
  <StateFormValidation
    :loading="loading"
    :error="error"
    :default-values="keptEntries"
    :submitting="submitting"
    :saved="saved"
    @submit="onSubmit"
    @cancel="router.push('/console/variables')"
  />
</template>
