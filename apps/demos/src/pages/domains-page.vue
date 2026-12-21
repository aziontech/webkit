<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/data-table'
  import PageHeader from '@aziontech/ui/page-header'
  import { toast } from '@aziontech/ui/toast'
  import { computed } from 'vue'
  import { useRouter } from 'vue-router'

  import DetailDomainsCard, { type DomainsCardDomain } from '../blocks/detail-domains-card.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'
  import { domains, removeDomain } from '../lib/products'

  const router = useRouter()
  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(700)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value
      ? 'The domains could not load. The server did not answer.'
      : ''
  )
  const rows = computed(() => (state.value ? [] : domains.value))

  const onRowAction = (
    _event: Event,
    { value, domain }: { value: DropdownMenuItemValue; domain: DomainsCardDomain }
  ) => {
    if (value === 'edit') router.push('/console/workloads/storefront')
    if (value === 'delete') {
      removeDomain(domain.id)
      toast.success(`${domain.domain} removed.`, { closable: true })
    }
  }
</script>

<template>
  <div class="layout-boundary">
    <div class="layout-column flex flex-col">
      <PageHeader
        title="Domains"
        description="The hostnames your workloads answer on, their environment and certificate."
      />
      <section class="layout-section-start pb-(--layout-section-gap)">
        <DetailDomainsCard
          :domains="rows"
          :loading="loading"
          :error="error"
          @create="router.push('/console/domains/create')"
          @retry="refresh(clear)"
          @row-action="onRowAction"
        />
      </section>
    </div>
  </div>
</template>
