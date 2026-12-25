<script setup lang="ts">
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import { ref, watch } from 'vue'

  const props = defineProps<{
    title: string
    label: string
    confirmLabel: string
    value: string
  }>()

  const emit = defineEmits<{
    save: [name: string]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const name = ref('')

  watch(
    open,
    (value) => {
      if (value) name.value = props.value
    },
    { immediate: true }
  )

  const selectText = (event: FocusEvent) => {
    if (event.target instanceof HTMLInputElement) event.target.select()
  }

  const save = () => {
    const next = name.value.trim()
    if (!next) return
    open.value = false
    emit('save', next)
  }
</script>

<template>
  <ConfirmDialog
    v-model:open="open"
    variant="primary"
    :title="title"
    :confirm-label="confirmLabel"
    :disabled="!name.trim()"
    @confirm="save"
  >
    <Field>
      <Field.Label>{{ label }}</Field.Label>
      <Input
        v-model="name"
        size="large"
        autocomplete="off"
        :max-length="80"
        data-autofocus
        @focus="selectText"
        @keydown.enter="save"
      />
    </Field>
  </ConfirmDialog>
</template>
