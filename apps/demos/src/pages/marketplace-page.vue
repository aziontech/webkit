<script setup lang="ts">
  import { computed, nextTick, ref } from 'vue'
  import { useRouter } from 'vue-router'

  import { sampleIntegrations } from '../blocks/view-marketplace.sample'
  import ViewMarketplace, {
    type MarketplaceInstall,
    type MarketplaceIntegration
  } from '../blocks/view-marketplace.vue'
  import MarketplaceHeader from '../components/marketplace-header.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'
  import { applications, findSolution } from '../lib/products'

  const integrations = ref<MarketplaceIntegration[]>(
    sampleIntegrations.map((integration) => ({
      ...integration,
      installedOn: [...integration.installedOn],
      configurable: Boolean(findSolution(integration.id))
    }))
  )
  const router = useRouter()

  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(700)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const loadError = computed(() =>
    state.value === 'error' && !refreshing.value
      ? 'The integrations could not load. The server did not answer.'
      : ''
  )

  const installing = ref(false)
  const installedApplication = ref('')
  let timer: ReturnType<typeof setTimeout> | undefined

  const onInstall = async (_event: Event, { integration, application }: MarketplaceInstall) => {
    installedApplication.value = ''
    await nextTick()
    installing.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      integrations.value = integrations.value.map((item) =>
        item.id === integration.id
          ? { ...item, installedOn: [...item.installedOn, application] }
          : item
      )
      installing.value = false
      installedApplication.value = application
    }, 1500)
  }

  const onOpenApplication = (_event: MouseEvent, { application }: MarketplaceInstall) => {
    const match = applications.value.find((item) => item.name === application)
    router.push(match ? `/console/applications/${match.id}` : '/console/applications')
  }
</script>

<template>
  <ViewMarketplace
    :integrations="state === 'empty' ? [] : integrations"
    :loading="loading"
    :load-error="loadError"
    :installing="installing"
    :installed-application="installedApplication"
    @install="onInstall"
    @open-application="onOpenApplication"
    @retry="refresh(clear)"
  >
    <template #header>
      <MarketplaceHeader section="integrations" />
    </template>
  </ViewMarketplace>
</template>
