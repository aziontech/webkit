<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'

  import CreatePage, {
    type CreatePageLabels,
    type CreatePageValues
  } from '../blocks/create-page.vue'
  import { addDomain } from '../lib/products'
  import { account } from '../lib/store'

  const LABELS: CreatePageLabels = { account: account.email }

  const router = useRouter()
  const saving = ref(false)

  const onSubmit = (_event: Event, values: CreatePageValues) => {
    saving.value = true
    setTimeout(() => {
      addDomain(values.domain)
      saving.value = false
      toast.success(`${values.domain} was added.`, { closable: true })
      router.push('/app/domains')
    }, 600)
  }
</script>

<template>
  <CreatePage
    class="max-h-(--demo-viewport-height)"
    :loading="saving"
    :labels="LABELS"
    home-href="/app"
    list-href="/app/domains"
    @submit="onSubmit"
    @cancel="router.push('/app/domains')"
    @account="router.push('/app/profile')"
  />
</template>
