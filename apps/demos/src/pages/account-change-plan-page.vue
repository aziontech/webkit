<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import AccountChangePlanDrawer, {
    type ChangePlanDrawerPlan
  } from '../blocks/account-change-plan-drawer.vue'

  const route = useRoute()
  const router = useRouter()
  const open = ref(false)
  const upgradeOpen = ref(false)
  const upgrading = ref(false)
  const anyOpen = computed(() => open.value || upgradeOpen.value)

  watch(anyOpen, (isOpen) => {
    if (isOpen || route.name !== 'account-change-plan') return
    router.push('/app/account/billing')
  })

  onMounted(() => {
    open.value = true
  })

  const onPlanSelect = (_event: MouseEvent, plan: ChangePlanDrawerPlan) => {
    if (plan.action === 'contact')
      toast.success(`Request for ${plan.name} sent to the sales team.`, { closable: true })
  }

  const onUpgrade = () => {
    upgrading.value = true
    setTimeout(() => {
      upgrading.value = false
    }, 900)
  }
</script>

<template>
  <div hidden>
    <AccountChangePlanDrawer
      v-model:open="open"
      v-model:upgrade-open="upgradeOpen"
      :show-trigger="false"
      :loading="upgrading"
      @plan-select="onPlanSelect"
      @upgrade="onUpgrade"
    />
  </div>
</template>
