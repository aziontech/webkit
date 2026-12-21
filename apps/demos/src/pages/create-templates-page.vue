<script setup lang="ts">
  import { computed } from 'vue'

  import TemplateBrowser from '../blocks/view-template-browser.vue'
  import MarketplaceHeader from '../components/marketplace-header.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'

  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(700)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value
      ? 'The templates could not load. The server did not answer.'
      : ''
  )
</script>

<template>
  <TemplateBrowser
    :loading="loading"
    :error="error"
    import-href="/console/create"
    @retry="refresh(clear)"
  >
    <template #header>
      <MarketplaceHeader section="templates" />
    </template>
  </TemplateBrowser>
</template>
