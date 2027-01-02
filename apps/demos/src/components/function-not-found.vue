<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'
  import { useRouter } from 'vue-router'

  defineOptions({ name: 'FunctionNotFound' })

  export interface FunctionNotFoundProps {
    /** The name from the link that matched no function. */
    name?: string
  }

  withDefaults(defineProps<FunctionNotFoundProps>(), { name: '' })

  const router = useRouter()
</script>

<template>
  <div class="layout-boundary">
    <div class="layout-column flex flex-col">
      <PageHeader title="Function not found" />
      <section class="layout-section-start pb-(--layout-section-gap)">
        <EmptyState
          bordered
          icon="az az-search"
          :title="name ? `No function matches ${name}` : 'No function matches this link'"
          description="No function with this name exists in the account. It may have been deleted, or the link may be out of date."
        >
          <template #actions>
            <Button
              label="Back to functions"
              variant="primary"
              size="medium"
              icon="az az-arrow-left"
              @click="router.push('/console/functions')"
            />
          </template>
        </EmptyState>
      </section>
    </div>
  </div>
</template>
