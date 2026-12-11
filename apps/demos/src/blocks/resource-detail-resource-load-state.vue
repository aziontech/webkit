<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Card from '@aziontech/ui/card'
  import Skeleton from '@aziontech/ui/skeleton'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './resource-detail.resource-copy'

  export interface ResourceLoadStateProps {
    /** The message the failed state shows; empty while the page loads. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ResourceLoadStateProps>(), {
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const facts = ['58%', '44%', '66%', '50%', '40%', '62%']
</script>

<template>
  <div class="layout-column layout-boundary flex min-w-0 flex-col">
    <section
      class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap) pb-(--layout-section-gap)"
    >
      <Alert
        v-if="error"
        severity="danger"
        :label="error"
        :action-label="copy.retry"
        @action="(event: MouseEvent) => emit('retry', event)"
      />
      <div
        v-else
        role="status"
        aria-busy="true"
        data-testid="resource-detail-wire"
      >
        <span class="sr-only">{{ copy.loadingResource }}</span>
        <div
          class="flex flex-col gap-(--layout-section-gap)"
          aria-hidden="true"
        >
          <Card :padded="false">
            <template #default>
              <div class="flex flex-col divide-y divide-(--border-default)">
                <div class="flex items-center gap-(--spacing-sm) p-(--spacing-md)">
                  <Skeleton
                    width="2rem"
                    height="2rem"
                  />
                  <Skeleton
                    width="16rem"
                    height="1.25rem"
                  />
                </div>
                <div
                  class="grid grid-cols-1 gap-(--spacing-md) p-(--spacing-md) sm:grid-cols-2 lg:grid-cols-3"
                >
                  <div
                    v-for="(width, index) in facts"
                    :key="index"
                    class="flex min-w-0 flex-col gap-(--spacing-xs)"
                  >
                    <Skeleton
                      width="5rem"
                      height="0.75rem"
                    />
                    <Skeleton
                      :width="width"
                      height="0.875rem"
                    />
                  </div>
                </div>
                <div class="p-(--spacing-md)">
                  <Skeleton
                    width="70%"
                    height="0.875rem"
                  />
                </div>
              </div>
            </template>
          </Card>
          <div class="flex flex-col gap-(--layout-group-gap)">
            <Skeleton
              width="6rem"
              height="1rem"
            />
            <Skeleton height="8rem" />
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
