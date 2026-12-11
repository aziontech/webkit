<script setup lang="ts">
  import { ref } from 'vue'

  import { sampleIntegrations } from '../blocks/view-marketplace.sample'
  import ViewMarketplace, {
    type MarketplaceInstall,
    type MarketplaceIntegration
  } from '../blocks/view-marketplace.vue'
  import MarketplaceHeader from '../components/marketplace-header.vue'

  const integrations = ref<MarketplaceIntegration[]>(
    sampleIntegrations.map((item) => ({ ...item, installedOn: [...item.installedOn] }))
  )
  const installing = ref(false)
  const installedApplication = ref('')

  const onInstall = (_event: Event, { integration, application }: MarketplaceInstall) => {
    if (installing.value) return
    installedApplication.value = ''
    installing.value = true
    setTimeout(() => {
      integrations.value = integrations.value.map((item) =>
        item.id === integration.id && !item.installedOn.includes(application)
          ? { ...item, installedOn: [...item.installedOn, application] }
          : item
      )
      installing.value = false
      installedApplication.value = application
    }, 900)
  }
</script>

<template>
  <ViewMarketplace
    :integrations="integrations"
    :installing="installing"
    :installed-application="installedApplication"
    @install="onInstall"
  >
    <template #header>
      <MarketplaceHeader section="integrations" />
    </template>
  </ViewMarketplace>
</template>
