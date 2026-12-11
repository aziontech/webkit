<script setup lang="ts">
  import { nextTick, ref } from 'vue'

  import { sampleIntegrations } from '../blocks/view-marketplace.sample'
  import ViewMarketplace, {
    type MarketplaceInstall,
    type MarketplaceIntegration
  } from '../blocks/view-marketplace.vue'
  import { findSolution } from '../lib/products'

  const integrations = ref<MarketplaceIntegration[]>(
    sampleIntegrations.map((integration) => ({
      ...integration,
      installedOn: [...integration.installedOn],
      configurable: Boolean(findSolution(integration.id))
    }))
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
</script>

<template>
  <ViewMarketplace
    :integrations="integrations"
    :installing="installing"
    :installed-application="installedApplication"
    @install="onInstall"
  />
</template>
