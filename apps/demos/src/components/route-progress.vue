<script setup lang="ts">
  import Progress from '@aziontech/ui/progress'
  import { onScopeDispose, ref } from 'vue'
  import { useRouter } from 'vue-router'

  const SHOW_AFTER = 300

  const router = useRouter()
  const pending = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const stop = () => {
    clearTimeout(timer)
    pending.value = false
  }

  const removers = [
    router.beforeEach((to, from) => {
      clearTimeout(timer)
      if (to.path !== from.path) timer = setTimeout(() => (pending.value = true), SHOW_AFTER)
    }),
    router.afterEach(stop),
    router.onError(stop)
  ]
  onScopeDispose(() => {
    clearTimeout(timer)
    for (const remove of removers) remove()
  })
</script>

<template>
  <div
    v-if="pending"
    class="pointer-events-none fixed inset-x-0 top-0 z-(--z-control-overlay)"
    data-testid="route-progress"
  >
    <Progress
      indeterminate
      size="small"
      aria-label="Loading the page"
    />
  </div>
</template>
