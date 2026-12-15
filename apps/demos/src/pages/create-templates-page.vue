<script setup lang="ts">
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'

  import TemplateBrowser, {
    type TemplateBrowserTemplate
  } from '../blocks/view-template-browser.vue'
  import MarketplaceHeader from '../components/marketplace-header.vue'
  import { hubTemplate } from '../lib/create'

  const router = useRouter()
  const loading = ref(false)
  let retryTimer: ReturnType<typeof setTimeout> | undefined

  const onRetry = () => {
    if (loading.value) return
    loading.value = true
    clearTimeout(retryTimer)
    retryTimer = setTimeout(() => {
      loading.value = false
    }, 700)
  }

  const onSelect = (_event: MouseEvent, template: TemplateBrowserTemplate) =>
    router.push(`/console/create/templates/${hubTemplate(template.id)}`)
</script>

<template>
  <TemplateBrowser
    :loading="loading"
    @select="onSelect"
    @retry="onRetry"
  >
    <template #header>
      <MarketplaceHeader section="templates" />
    </template>
  </TemplateBrowser>
</template>
