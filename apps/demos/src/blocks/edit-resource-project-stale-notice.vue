<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import { computed, ref } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './edit-resource.resource-copy'

  export interface ProjectStaleNoticeProps {
    /** Which notice shows: `conflict` offers Reload, `reloaded` offers Undo; null shows none. */
    freshness: 'conflict' | 'reloaded' | null
    /** A save is in flight: Reload locks. */
    saving?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ProjectStaleNoticeProps>(), {
    saving: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    reload: [event: MouseEvent]
    undo: [event: MouseEvent]
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
  const noticeEl = ref<{ $el?: HTMLElement } | null>(null)

  defineExpose({
    /** Moves focus to the notice on screen. */
    focus: () => noticeEl.value?.$el?.focus?.()
  })
</script>

<template>
  <div class="layout-section-start">
    <Alert
      v-if="freshness === 'conflict'"
      key="conflict"
      ref="noticeEl"
      severity="warning"
      data-testid="stale-record-notice"
    >
      <strong class="[font-weight:inherit]">{{ copy.staleTitle }}</strong>
      {{ copy.staleBody }}
      <template #actions>
        <Button
          type="button"
          :label="copy.reload"
          variant="secondary"
          size="medium"
          icon="az az-refresh"
          :disabled="saving"
          @click="(event: MouseEvent) => emit('reload', event)"
        />
      </template>
    </Alert>
    <Alert
      v-else-if="freshness === 'reloaded'"
      key="reloaded"
      ref="noticeEl"
      severity="info"
      data-testid="stale-record-reloaded"
    >
      <strong class="[font-weight:inherit]">{{ copy.reloadedTitle }}</strong>
      {{ copy.reloadedBody }}
      <template #actions>
        <Button
          type="button"
          :label="copy.undo"
          variant="secondary"
          size="medium"
          @click="(event: MouseEvent) => emit('undo', event)"
        />
      </template>
    </Alert>
  </div>
</template>
