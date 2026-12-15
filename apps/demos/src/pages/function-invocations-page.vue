<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import { toast } from '@aziontech/ui/toast'
  import { computed } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import { sampleFunction } from '../blocks/detail-invocations.sample'
  import DetailInvocations, { type InvocationsInvocation } from '../blocks/detail-invocations.vue'

  const route = useRoute()
  const router = useRouter()
  const name = computed(() => String(route.params.name ?? ''))
  const functionDetail = computed(() => ({ ...sampleFunction, id: name.value, name: name.value }))

  const onReplay = (_event: MouseEvent, invocation: InvocationsInvocation) => {
    toast.info(`Replaying invocation ${invocation.id}.`)
    setTimeout(
      () => toast.success(`Invocation ${invocation.id} replayed.`, { closable: true }),
      900
    )
  }

  const onInvocationAction = (_event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue) => {
    if (value === 'settings') router.push(`/console/functions/${name.value}/settings`)
    if (value === 'events') router.push('/console/real-time-events')
  }
</script>

<template>
  <DetailInvocations
    :function-detail="functionDetail"
    @replay="onReplay"
    @invocation-action="onInvocationAction"
  />
</template>
