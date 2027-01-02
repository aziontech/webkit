<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'

  import CreatePage, {
    type CreatePageLabels,
    type CreatePageValues
  } from '../blocks/create-page.vue'
  import { useSettledLeave } from '../lib/leave'
  import { addDomain } from '../lib/products'
  import { account } from '../lib/store'

  const LABELS: CreatePageLabels = { account: account.email }

  const router = useRouter()
  const { leave, leaveLater } = useSettledLeave()
  const saving = ref(false)

  const onSubmit = (_event: Event, values: CreatePageValues) => {
    const leaveForm = leaveLater()
    saving.value = true
    setTimeout(() => {
      addDomain(values.domain, {
        name: values.name,
        dnssec: values.dnssec,
        active: values.active,
        tags: values.tags.filter((tag) => tag.key)
      })
      saving.value = false
      toast.success(`${values.domain} added.`, { closable: true })
      leaveForm('/console/domains')
    }, 600)
  }
</script>

<template>
  <CreatePage
    account="name@example.com"
    class="max-h-(--demo-viewport-height)"
    :loading="saving"
    :labels="LABELS"
    home-href="/console"
    list-href="/console/domains"
    @submit="onSubmit"
    @cancel="leave('/console/domains')"
    @account="router.push('/console/profile')"
  />
</template>
