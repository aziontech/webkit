<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { onBeforeUnmount, ref } from 'vue'

  import CreateDatabasePage, { type CreateDatabaseValues } from '../parts/create-database-page.vue'

  const TAKEN = ['acme-store', 'feature-flags']
  const CREATE_TOAST = 'create-database'
  const saving = ref(false)
  const nameError = ref('')
  const error = ref('')
  let timer: ReturnType<typeof setTimeout> | undefined

  const onSubmit = (values: CreateDatabaseValues) => {
    const { name } = values
    saving.value = true
    nameError.value = ''
    error.value = ''
    toast.dismiss(CREATE_TOAST)
    clearTimeout(timer)
    timer = setTimeout(() => {
      if (TAKEN.includes(name.toLowerCase()))
        nameError.value = `A database named ${name} already exists. Pick another name.`
      else if (name.toLowerCase().startsWith('offline')) {
        error.value = "The request didn't reach the server. Your entries are kept."
        toast.error("The database wasn't created.", {
          id: CREATE_TOAST,
          description: error.value,
          action: { label: 'Try again', onClick: () => onSubmit(values) }
        })
      } else
        toast.success(`Database ${name} created.`, {
          id: CREATE_TOAST,
          description: 'It is empty. Create a table or run a query to add one.',
          actions: [
            { label: 'Open database', onClick: () => {} },
            { label: 'Create table', onClick: () => {} }
          ]
        })
      saving.value = false
    }, 900)
  }

  onBeforeUnmount(() => {
    clearTimeout(timer)
    toast.dismiss(CREATE_TOAST)
  })
</script>

<template>
  <CreateDatabasePage
    :saving="saving"
    :name-error="nameError"
    :error="error"
    account="name@example.com"
    @submit="onSubmit"
  />
</template>
