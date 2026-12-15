<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import { computed } from 'vue'

  import { ACTIVITY_HISTORY_COPY, type ActivityHistoryCopy } from './account-activity-history.activity-history-copy'

  export interface ActivityEmptyPeriodProps {
    /** The label of the button that widens the period; empty at the retention limit. */
    widenLabel: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ActivityHistoryCopy>
  }

  const props = withDefaults(defineProps<ActivityEmptyPeriodProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    widen: [event: MouseEvent]
  }>()

  const copy = computed<ActivityHistoryCopy>(() => ({ ...ACTIVITY_HISTORY_COPY, ...props.labels }))
</script>

<template>
  <Card :padded="false">
    <template #default>
      <EmptyState
        size="medium"
        class="flex-1"
        icon="az az-history"
        :title="copy.emptyPeriodTitle"
        :description="widenLabel ? copy.emptyPeriodDescription : copy.emptyRetentionDescription"
      >
        <template
          v-if="widenLabel"
          #actions
        >
          <Button
            :label="widenLabel"
            variant="secondary"
            size="small"
            @click="emit('widen', $event)"
          />
        </template>
      </EmptyState>
    </template>
  </Card>
</template>
