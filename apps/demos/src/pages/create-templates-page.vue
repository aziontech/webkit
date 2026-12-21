<script setup lang="ts">
  import { computed } from 'vue'
  import { useRouter } from 'vue-router'

  import TemplateBrowser, {
    type TemplateBrowserTemplate
  } from '../blocks/view-template-browser.vue'
  import MarketplaceHeader from '../components/marketplace-header.vue'
  import { hubTemplate } from '../lib/create'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'

  const router = useRouter()

  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(700)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value
      ? 'The templates could not load. The server did not answer.'
      : ''
  )

  const onSelect = (_event: MouseEvent, template: TemplateBrowserTemplate) =>
    router.push(`/console/create/templates/${hubTemplate(template.id)}`)
</script>

<template>
  <TemplateBrowser
    :loading="loading"
    :error="error"
    @select="onSelect"
    @retry="refresh(clear)"
  >
    <template #header>
      <MarketplaceHeader section="templates" />
    </template>
  </TemplateBrowser>
</template>
