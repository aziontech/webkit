<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'
  import { useRouter } from 'vue-router'

  defineOptions({ name: 'ApplicationNotFound' })

  export interface ApplicationNotFoundProps {
    /** The name from the link that matched no application. */
    name?: string
  }

  withDefaults(defineProps<ApplicationNotFoundProps>(), { name: '' })

  const router = useRouter()
</script>

<template>
  <div class="layout-boundary">
    <div class="layout-column flex flex-col">
      <PageHeader title="Application not found" />
      <section class="layout-section-start pb-(--layout-section-gap)">
        <EmptyState
          bordered
          icon="az az-search"
          :title="name ? `No application matches ${name}` : 'No application matches this link'"
          description="No application with this name exists in the account. It may have been deleted, or the link may be out of date."
        >
          <template #actions>
            <Button
              label="Back to applications"
              variant="primary"
              size="medium"
              icon="az az-arrow-left"
              @click="router.push('/app/applications')"
            />
          </template>
        </EmptyState>
      </section>
    </div>
  </div>
</template>
