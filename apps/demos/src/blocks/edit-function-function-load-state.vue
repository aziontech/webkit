<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import EmptyState from '@aziontech/ui/empty-state'
  import Skeleton from '@aziontech/ui/skeleton'
  import {
    type ResourceErrorInput,
    resourceErrorKind,
    resourceErrorMessage,
    toResourceError
  } from '@aziontech/ui/utils/resource-error'
  import { computed } from 'vue'

  import { FUNCTION_COPY, type FunctionCopy } from './edit-function.function-copy'
  import type { FunctionEditorTab } from './edit-function.vue'

  export interface FunctionLoadStateProps {
    /** The tab the skeleton stands in for. */
    tab: FunctionEditorTab
    /** Why the function could not load: no access on 401 or 403, gone on 404 or 410, otherwise a danger alert with Try again. */
    error?: ResourceErrorInput
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<FunctionCopy>
  }

  const props = withDefaults(defineProps<FunctionLoadStateProps>(), {
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
  }>()

  const copy = computed<FunctionCopy>(() => ({ ...FUNCTION_COPY, ...props.labels }))
  const failed = computed(() => !!toResourceError(props.error))
  const kind = computed(() => resourceErrorKind(props.error))
  const blocked = computed(() =>
    kind.value === 'permission'
      ? {
          icon: 'az az-lock',
          title: copy.value.noAccess,
          description: copy.value.noAccessDescription
        }
      : {
          icon: 'az az-search',
          title: copy.value.notFound,
          description: copy.value.notFoundDescription
        }
  )

  const codeLines = ['40%', '64%', '52%', '0', '72%', '48%', '80%', '36%', '0', '56%', '68%', '28%']
</script>

<template>
  <section class="flex min-h-0 flex-1 flex-col overflow-auto">
    <div
      v-if="failed"
      class="layout-column-form layout-boundary flex min-w-0 flex-1 flex-col"
    >
      <div class="layout-section-start flex flex-1 flex-col">
        <Alert
          v-if="kind === 'generic'"
          severity="danger"
          :title="copy.loadFailed"
          :label="resourceErrorMessage(error) || copy.notLoaded"
          :action-label="copy.retry"
          data-testid="edit-function__load-error"
          @action="(event: MouseEvent) => emit('retry', event)"
        />
        <EmptyState
          v-else
          class="flex-1"
          size="small"
          bordered
          :heading-level="2"
          :icon="blocked.icon"
          :title="blocked.title"
          :description="blocked.description"
          :data-type="kind"
          data-testid="edit-function__blocked"
        />
      </div>
    </div>
    <div
      v-else-if="tab === 'code'"
      class="flex min-h-0 flex-1 flex-col"
      role="status"
      aria-busy="true"
      :aria-label="copy.loadingSource"
      data-testid="edit-function__loading"
    >
      <div
        class="flex shrink-0 items-center gap-(--spacing-xs) border-b border-(--border-default) px-(--layout-boundary-inline) bar-md"
      >
        <Skeleton
          width="var(--size-40)"
          height="var(--size-8)"
        />
        <Skeleton
          width="var(--size-48)"
          height="var(--size-3)"
        />
      </div>
      <div class="flex flex-col gap-(--spacing-xs) px-(--spacing-sm) py-(--spacing-sm)">
        <div
          v-for="(width, line) in codeLines"
          :key="line"
          class="flex h-(--size-4) items-center gap-(--spacing-md)"
        >
          <Skeleton
            width="var(--size-4)"
            height="var(--size-3)"
          />
          <Skeleton
            v-if="width !== '0'"
            :width="width"
            height="var(--size-3)"
          />
        </div>
      </div>
    </div>
    <div
      v-else
      class="layout-column-form layout-boundary flex min-w-0 flex-col"
      role="status"
      aria-busy="true"
      :aria-label="copy.loadingSettings"
      data-testid="edit-function__loading"
    >
      <div class="layout-section-start flex flex-col gap-(--layout-section-gap)">
        <div
          v-for="group in 2"
          :key="group"
          class="flex flex-col gap-(--spacing-sm)"
        >
          <Skeleton
            width="var(--size-24)"
            height="var(--size-4)"
          />
          <Skeleton
            height="var(--size-32)"
            class="w-full"
          />
        </div>
      </div>
    </div>
  </section>
</template>
