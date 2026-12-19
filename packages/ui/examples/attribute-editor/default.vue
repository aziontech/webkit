<script setup>
  import AttributeEditor from '@aziontech/ui/attribute-editor'
  import Button from '@aziontech/ui/button'
  import { computed, nextTick, ref } from 'vue'

  const definition = [
    { key: 'key', label: 'Key', placeholder: 'MY_VARIABLE', required: true },
    { key: 'value', label: 'Value', placeholder: 'my-value' }
  ]

  const items = ref([
    { key: 'API_BASE_URL', value: 'https://api.example.com' },
    { key: 'max uploads', value: '25' }
  ])
  const submitted = ref(false)
  const formEl = ref(null)

  const errors = computed(() =>
    submitted.value
      ? items.value.map((item) => {
          if (!item.key.trim()) return { key: 'Key is required.' }
          if (!/^[A-Z0-9_]+$/.test(item.key))
            return { key: 'Use only uppercase letters, numbers, and underscores.' }
          return undefined
        })
      : []
  )

  const onSave = async () => {
    submitted.value = true
    await nextTick()
    formEl.value?.querySelector('[aria-invalid="true"]')?.focus()
  }
</script>

<template>
  <form
    ref="formEl"
    class="flex flex-col items-start gap-(--spacing-md)"
    novalidate
    @submit.prevent="onSave"
  >
    <AttributeEditor
      v-model:items="items"
      :definition="definition"
      :errors="errors"
      :limit="10"
      :min-items="1"
      add-button-label="Add variable"
      remove-button-label="Remove variable"
      aria-label="Environment variables"
    />
    <Button
      type="submit"
      label="Save"
      variant="primary"
      size="medium"
    />
  </form>
</template>
