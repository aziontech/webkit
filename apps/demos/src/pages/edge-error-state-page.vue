<script setup lang="ts">
  import Spinner from '@aziontech/ui/spinner'
  import { onBeforeUnmount, ref } from 'vue'
  import { useRouter } from 'vue-router'

  import StateEdgeErrorPage from '../blocks/state-edge-error-page.vue'
  import TopBarAuth from '../blocks/top-bar-auth.vue'
  import { useInAppLinks } from '../lib/in-app-links'

  const failedRequest = {
    host: 'www.example.com',
    requestId: '8f3c91ab2e4d7a10',
    time: '2026-11-18T14:02:11Z',
    location: 'Ashburn, US (IAD)'
  }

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
    router.push('/console')
  }

  const onDocs = (event: MouseEvent) => {
    event.preventDefault()
    router.push('/docs')
  }

  onBeforeUnmount(() => clearTimeout(reloadTimer))
</script>

<template>
  <TopBarAuth
    home-href="/console"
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
    v-bind="failedRequest"
    @retry="onRetry"
    @back="onBack"
  />
</template>
