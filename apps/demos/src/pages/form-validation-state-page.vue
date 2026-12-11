<script setup lang="ts">
  import { onBeforeUnmount, ref } from 'vue'

  import StateFormValidation, {
    type FormValidationSaved,
    type FormValidationValues
  } from '../blocks/state-form-validation.vue'

  const submitting = ref(false)
  const saved = ref<FormValidationSaved>()
  let saveTimer: ReturnType<typeof setTimeout> | undefined

  const onSubmit = (_event: Event, values: FormValidationValues) => {
    submitting.value = true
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
    :submitting="submitting"
    :saved="saved"
    @submit="onSubmit"
  />
</template>
