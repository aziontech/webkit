<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/data-table'
  import PageHeader from '@aziontech/ui/page-header'
  import { toast } from '@aziontech/ui/toast'
  import { useRouter } from 'vue-router'

  import DetailDomainsCard, { type DomainsCardDomain } from '../blocks/detail-domains-card.vue'
  import { domains, removeDomain } from '../lib/products'

  const router = useRouter()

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
          :domains="domains"
          @create="router.push('/console/domains/create')"
          @row-action="onRowAction"
        />
      </section>
    </div>
  </div>
</template>
