<script setup lang="ts">
  import Spinner from '@aziontech/ui/spinner'
  import { toast } from '@aziontech/ui/toast'
  import { onBeforeUnmount, ref } from 'vue'
  import { useRouter } from 'vue-router'

  import StateEdgeErrorPage from '../blocks/state-edge-error-page.vue'
  import TopBarAuth from '../blocks/top-bar-auth.vue'
  import { useInAppLinks } from '../lib/in-app-links'

  const router = useRouter()

  useInAppLinks()
  const reloading = ref(false)
  let reloadTimer: ReturnType<typeof setTimeout> | undefined

  const onRetry = (event: MouseEvent) => {
    event.preventDefault()
    reloading.value = true
    clearTimeout(reloadTimer)
    reloadTimer = setTimeout(() => {
      reloading.value = false
    }, 700)
  }

  const onBack = (event: MouseEvent) => {
    event.preventDefault()
    router.push('/app/home')
  }

  const onDocs = (event: MouseEvent) => {
    event.preventDefault()
    toast.info('Docs are not part of this mock.')
  }

  onBeforeUnmount(() => clearTimeout(reloadTimer))
</script>

<template>
  <TopBarAuth
    home-href="/app/home"
    @docs="onDocs"
  />
  <div
    v-if="reloading"
    class="flex min-h-dvh items-center justify-center"
  >
    <span class="flex size-6 text-(--text-muted)">
      <Spinner
        aria-label="Reloading the page"
        class="w-full"
      />
    </span>
  </div>
  <StateEdgeErrorPage
    v-else
    @retry="onRetry"
    @back="onBack"
  />
</template>
