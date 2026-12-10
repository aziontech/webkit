<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import ScrollArea from '@aziontech/ui/scroll-area'
  import Skeleton from '@aziontech/ui/skeleton'
  import { computed } from 'vue'

  import { VERSION_COPY, type VersionCopy } from '../version-copy'

  export interface CreatingWireProps {
    /** Name of the version being copied. */
    versionName: string
    /** What the busy status reads; left empty, it names the version being copied. */
    label?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VersionCopy>
  }

  const props = withDefaults(defineProps<CreatingWireProps>(), { label: '', labels: () => ({}) })

  const copy = computed<VersionCopy>(() => ({ ...VERSION_COPY, ...props.labels }))

  const wireSections = [
    { id: 'general', rows: ['62%', '48%'] },
    { id: 'modules', rows: ['54%', '66%', '44%'] }
  ]
</script>

<template>
  <section
    class="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] transition-opacity duration-moderate-01 ease-productive-entrance data-processing:opacity-32 motion-reduce:transition-none"
  >
    <ScrollArea
      :aria-label="copy.settingsPaneLabel"
      fade
    >
      <div
        role="status"
        aria-busy="true"
        class="layout-column-form layout-boundary-inline flex min-w-0 flex-col pb-(--layout-section-gap) pt-(--layout-section-gap)"
        data-testid="version-detail-wire"
      >
        <span class="sr-only">{{ label || copy.creatingFrom(versionName) }}</span>
        <div
          class="flex flex-col gap-(--spacing-xs)"
          aria-hidden="true"
        >
          <Skeleton
            width="8rem"
            height="1.25rem"
          />
          <Skeleton
            width="18rem"
            height="0.875rem"
          />
        </div>
        <div
          class="mt-(--layout-section-gap) flex flex-col gap-(--layout-section-gap)"
          aria-hidden="true"
        >
          <div
            v-for="section in wireSections"
            :key="section.id"
            class="flex flex-col gap-(--layout-group-gap)"
          >
            <Skeleton
              width="6rem"
              height="1rem"
            />
            <Card :padded="false">
              <template #default>
                <div class="flex flex-col divide-y divide-(--border-default)">
                  <div
                    v-for="(width, index) in section.rows"
                    :key="index"
                    class="flex items-center gap-(--spacing-md) p-(--spacing-md)"
                  >
                    <div class="flex min-w-0 flex-1 flex-col gap-(--spacing-xs)">
                      <Skeleton
                        width="7rem"
                        height="0.875rem"
                      />
                      <Skeleton
                        :width="width"
                        height="0.75rem"
                      />
                    </div>
                    <span class="flex shrink-0">
                      <Skeleton
                        width="2.25rem"
                        height="1.25rem"
                      />
                    </span>
                  </div>
                </div>
              </template>
            </Card>
          </div>
        </div>
      </div>
    </ScrollArea>
  </section>
</template>
