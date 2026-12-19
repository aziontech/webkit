<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'

  import CreateWizard, { type CreateWizardSubmission } from '../blocks/create-wizard.vue'

  const LISTS = '/console/network-lists'

  const router = useRouter()
  const creating = ref(false)

  const onSubmit = (_event: MouseEvent, values: CreateWizardSubmission) => {
    creating.value = true
    setTimeout(() => {
      creating.value = false
      toast.success(`${values.name} created.`, { closable: true })
      router.push(LISTS)
    }, 900)
  }
</script>

<template>
  <CreateWizard
    :loading="creating"
    account-name="jane.doe@example.com"
    home-href="/console"
    @submit="onSubmit"
    @cancel="router.push(LISTS)"
    @create-policy="
      toast.info('Policy creation opens in a new tab in the console.', { closable: true })
    "
  />
</template>
