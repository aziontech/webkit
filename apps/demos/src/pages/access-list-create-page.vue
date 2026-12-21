<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'

  import CreateWizard, { type CreateWizardSubmission } from '../blocks/create-wizard.vue'
  import { createNetworkList } from '../lib/network-lists'

  const LISTS = '/console/network-lists'

  const router = useRouter()
  const creating = ref(false)

  const onSubmit = (_event: MouseEvent, values: CreateWizardSubmission) => {
    creating.value = true
    setTimeout(() => {
      creating.value = false
      const { name } = createNetworkList(values)
      toast.success(`${name} created.`, { closable: true })
      router.push(LISTS)
    }, 900)
  }
</script>

<template>
  <CreateWizard
    class="max-h-(--demo-viewport-height)"
    :loading="creating"
    account-name="jane.doe@example.com"
    home-href="/console"
    :list-href="LISTS"
    @submit="onSubmit"
    @cancel="router.push(LISTS)"
    @create-policy="router.push('/console/firewall')"
  />
</template>
