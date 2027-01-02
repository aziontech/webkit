<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'

  import { samplePolicies } from '../blocks/create-wizard.sample'
  import CreateWizard, { type CreateWizardSubmission } from '../blocks/create-wizard.vue'
  import { useSettledLeave } from '../lib/leave'
  import { createNetworkList } from '../lib/network-lists'

  const LISTS = '/console/network-lists'

  const router = useRouter()
  const { leave, leaveLater } = useSettledLeave()
  const creating = ref(false)

  const onSubmit = (_event: MouseEvent, values: CreateWizardSubmission) => {
    const leaveWizard = leaveLater()
    creating.value = true
    setTimeout(() => {
      creating.value = false
      const { name } = createNetworkList(values)
      toast.success(`${name} created.`, { closable: true })
      leaveWizard(LISTS)
    }, 900)
  }
</script>

<template>
  <CreateWizard
    class="max-h-(--demo-viewport-height)"
    :loading="creating"
    :policies="samplePolicies"
    account-name="jane.doe@example.com"
    home-href="/console"
    :list-href="LISTS"
    @submit="onSubmit"
    @cancel="leave(LISTS)"
    @create-policy="router.push('/console/firewall')"
  />
</template>
