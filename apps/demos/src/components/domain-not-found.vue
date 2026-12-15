<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'
  import { useRouter } from 'vue-router'

  defineOptions({ name: 'DomainNotFound' })

  export interface DomainNotFoundProps {
    /** The ID from the link that matched no domain. */
    id?: string
  }

  withDefaults(defineProps<DomainNotFoundProps>(), { id: '' })

  const router = useRouter()
</script>

<template>
  <div class="layout-boundary">
    <div class="layout-column flex flex-col">
      <PageHeader title="Domain not found" />
      <section class="layout-section-start pb-(--layout-section-gap)">
        <EmptyState
          bordered
          icon="az az-search"
          :title="id ? `No domain matches ${id}` : 'No domain matches this link'"
          description="No domain with this ID exists in the account. It may have been deleted, or the link may be out of date."
        >
          <template #actions>
            <Button
              label="Back to domains"
              variant="primary"
              size="medium"
              icon="az az-arrow-left"
              @click="router.push('/console/domains')"
            />
          </template>
        </EmptyState>
      </section>
    </div>
  </div>
</template>
