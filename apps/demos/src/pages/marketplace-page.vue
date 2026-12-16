<script setup lang="ts">
  import { nextTick, ref } from 'vue'
  import { useRouter } from 'vue-router'

  import { sampleIntegrations } from '../blocks/view-marketplace.sample'
  import ViewMarketplace, {
    type MarketplaceInstall,
    type MarketplaceIntegration
  } from '../blocks/view-marketplace.vue'
  import MarketplaceHeader from '../components/marketplace-header.vue'
  import { applications, findSolution } from '../lib/products'

  const integrations = ref<MarketplaceIntegration[]>(
    sampleIntegrations.map((integration) => ({
      ...integration,
      installedOn: [...integration.installedOn],
      configurable: Boolean(findSolution(integration.id))
    }))
  )
  const router = useRouter()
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
    :integrations="integrations"
    :installing="installing"
    :installed-application="installedApplication"
    @install="onInstall"
    @open-application="onOpenApplication"
  >
    <template #header>
      <MarketplaceHeader section="integrations" />
    </template>
  </ViewMarketplace>
</template>
