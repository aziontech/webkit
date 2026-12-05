<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'
  import { computed } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  const route = useRoute()
  const router = useRouter()
  const path = computed(() => route.fullPath)
</script>

<template>
  <div class="layout-boundary">
    <div class="layout-column flex flex-col">
      <PageHeader
        title="Page not found"
        description="This address does not match a page of the demos."
      />
      <section class="layout-section-start pb-(--layout-section-gap)">
        <EmptyState
          bordered
          icon="az az-search"
          title="Nothing lives at this address"
          :description="`No page answers ${path}. Check the address, or go back to the home page.`"
        >
          <template #actions>
            <Button
              label="Back to the home page"
              variant="primary"
              size="medium"
              icon="az az-arrow-left"
              @click="router.push('/')"
            />
          </template>
        </EmptyState>
      </section>
    </div>
  </div>
</template>
