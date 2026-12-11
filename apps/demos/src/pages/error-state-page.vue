<script setup lang="ts">
  import { useRouter } from 'vue-router'

  import { sampleErrorReference } from '../blocks/state-error-page.sample'
  import StateErrorPage from '../blocks/state-error-page.vue'

  const router = useRouter()

  const onHome = (event: MouseEvent) => {
    event.preventDefault()
    router.push('/app/home')
  }
</script>

<template>
  <StateErrorPage
    v-bind="sampleErrorReference"
    home-href="/app/home"
    @home="onHome"
  />
</template>
