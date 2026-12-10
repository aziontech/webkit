<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'
  import { useRouter } from 'vue-router'

  defineOptions({ name: 'SupportNotFound' })

  export interface SupportNotFoundProps {
    /** What the link pointed at, such as Ticket or Customer. */
    label?: string
    /** The same noun inside a sentence, such as ticket or customer. */
    noun?: string
    /** The id from the link that matched nothing. */
    id?: string
  }

  withDefaults(defineProps<SupportNotFoundProps>(), { label: 'Ticket', noun: 'ticket', id: '' })

  const router = useRouter()
</script>

<template>
  <div class="layout-boundary">
    <div class="layout-column flex flex-col">
      <PageHeader :title="`${label} not found`" />
      <section class="layout-section-start pb-(--layout-section-gap)">
        <EmptyState
          bordered
          icon="az az-search"
          :title="id ? `No ${noun} matches ${id}` : `No ${noun} matches this link`"
          description="It may have been deleted or merged, or the link may be out of date."
        >
          <template #actions>
            <Button
              label="Back to tickets"
              variant="primary"
              size="medium"
              icon="az az-arrow-left"
              @click="router.push('/app/support')"
            />
          </template>
        </EmptyState>
      </section>
    </div>
  </div>
</template>
