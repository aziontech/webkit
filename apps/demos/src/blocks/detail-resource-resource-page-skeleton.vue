<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Skeleton from '@aziontech/ui/skeleton'
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import { onMounted } from 'vue'

  export interface ResourcePageSkeletonProps {
    /** What is loading, read once by assistive technology. */
    label: string
  }

  const props = defineProps<ResourcePageSkeletonProps>()

  const { announce } = useAnnouncer()
  onMounted(() => announce(props.label))

  const tabs = ['5rem', '4.5rem', '6rem', '5.5rem']
  const rows = ['62%', '48%', '56%', '40%', '52%']
</script>

<template>
  <div
    data-block="detail/detail-resource"
    aria-busy="true"
    class="flex min-h-0 min-w-0 flex-1 flex-col"
    data-testid="resource-page-skeleton"
  >
    <span class="sr-only">{{ label }}</span>

    <div class="border-b border-(--border-default)">
      <div class="layout-boundary flex items-center gap-(--spacing-lg) py-(--spacing-sm)">
        <Skeleton
          v-for="(width, index) in tabs"
          :key="index"
          :width="width"
          height="1rem"
        />
      </div>
    </div>

    <div class="layout-column layout-boundary flex min-w-0 flex-col">
      <div
        class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap) pb-(--layout-section-gap)"
      >
        <div class="flex flex-col gap-(--spacing-xs)">
          <Skeleton
            width="12rem"
            height="1.25rem"
          />
          <Skeleton
            width="20rem"
            height="0.875rem"
          />
        </div>

        <Card :padded="false">
          <template #default>
            <div class="flex flex-col divide-y divide-(--border-default)">
              <div
                v-for="(width, index) in rows"
                :key="index"
                class="flex items-center gap-(--spacing-md) p-(--spacing-md)"
              >
                <Skeleton
                  width="7rem"
                  height="0.875rem"
                />
                <div class="flex min-w-0 flex-1">
                  <Skeleton
                    :width="width"
                    height="0.875rem"
                  />
                </div>
              </div>
            </div>
          </template>
        </Card>
      </div>
    </div>
  </div>
</template>
