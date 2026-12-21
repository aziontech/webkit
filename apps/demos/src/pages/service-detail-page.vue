<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import { computed } from 'vue'
  import { useRoute } from 'vue-router'

  import StateErrorPage from '../blocks/state-error-page.vue'
  import { findService } from '../lib/services'
  import ServiceTabsPage from './service-tabs-page.vue'

  const route = useRoute()
  const service = computed(() => findService(route.params.id))
</script>

<template>
  <ServiceTabsPage
    v-if="service"
    :key="service.id"
    :service="service"
  />
  <template v-else>
    <ConsoleLayout.Breadcrumb
      :items="[{ label: 'Services', href: '/console/services' }, { label: 'Not found' }]"
    />
    <StateErrorPage
      :code="404"
      error-code="SERVICE_NOT_FOUND"
      :labels="{ heading: () => 'Service not found' }"
      :title="`No service matches ${String(route.params.id)}`"
      description="It may have been deleted, or the link may be out of date."
    >
      <template #actions>
        <Button
          label="View resources"
          variant="secondary"
          size="medium"
          icon="az az-arrow-left"
          href="/console/resources"
        />
      </template>
    </StateErrorPage>
  </template>
</template>
