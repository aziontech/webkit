<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
  import { useRouter } from 'vue-router'

  import { sampleApplications } from '../blocks/view-marketplace.sample'
  import ViewMarketplace, { type MarketplaceInstall } from '../blocks/view-marketplace.vue'
  import MarketplaceHeader from '../components/marketplace-header.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'
  import { applicationPath, integrations, runSolutionInstall } from '../lib/products'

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
  let mounted = true

  const onInstall = async (_event: Event, { integration, application }: MarketplaceInstall) => {
    installedApplication.value = ''
    await nextTick()
    installing.value = true
    runSolutionInstall(integration, application, () => {
      installing.value = false
      installedApplication.value = application
      if (!mounted)
        toast.success(`${integration.name} is installed on ${application}.`, { closable: true })
    })
  }

  const onOpenApplication = (_event: MouseEvent, { application }: MarketplaceInstall) =>
    router.push(applicationPath(application))

  onBeforeUnmount(() => {
    mounted = false
  })
</script>

<template>
  <ViewMarketplace
    :integrations="state === 'empty' ? [] : integrations"
    :applications="sampleApplications"
    :loading="loading"
    :load-error="loadError"
    :installing="installing"
    :details-href="(integration) => `/console/marketplace/${integration.id}`"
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
