<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'

  import ViewCustomPages, { type ViewCustomPagesRecord } from '../blocks/view-custom-pages.vue'
  import {
    customPageFormValues,
    customPages,
    findCustomPage,
    removeCustomPage,
    saveCustomPage
  } from '../lib/products'

  const router = useRouter()
  const loading = ref(false)
  const deleting = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const refresh = () => {
    if (loading.value) return
    loading.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      loading.value = false
    }, 700)
  }

  const clone = (customPage: ViewCustomPagesRecord) => {
    const values = customPageFormValues(customPage.id)
    if (!values) return
    const taken = new Set(customPages.value.map((row) => row.name))
    let name = `${customPage.name}-copy`
    for (let n = 2; taken.has(name); n += 1) name = `${customPage.name}-copy-${n}`
    const id = saveCustomPage(null, { ...values, name, active: false })
    toast.success(`${findCustomPage(id)?.name} was created from ${customPage.name}.`, {
      closable: true
    })
  }

  const onRowAction = (
    _event: Event,
    { value, customPage }: { value: unknown; customPage: ViewCustomPagesRecord }
  ) => {
    if (value === 'edit') router.push(`/app/custom-pages/${customPage.id}`)
    if (value === 'duplicate') clone(customPage)
  }

  const onDelete = (_event: Event, customPage: ViewCustomPagesRecord) => {
    deleting.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      removeCustomPage(customPage.id)
      deleting.value = false
      toast.success(`${customPage.name} was deleted.`, { closable: true })
    }, 600)
  }
</script>

<template>
  <ViewCustomPages
    :custom-pages="customPages"
    :loading="loading"
    :deleting="deleting"
    @create="router.push('/app/custom-pages/new')"
    @refresh="refresh"
    @retry="refresh"
    @row-action="onRowAction"
    @delete="onDelete"
  />
</template>
