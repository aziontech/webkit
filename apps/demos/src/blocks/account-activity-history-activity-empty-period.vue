<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'

  export interface ActivityEmptyPeriodProps {
    /** The label of the button that widens the period; empty at the retention limit. */
    widenLabel: string
  }

  defineProps<ActivityEmptyPeriodProps>()

  const emit = defineEmits<{
    widen: [event: MouseEvent]
  }>()
</script>

<template>
  <Card :padded="false">
    <template #default>
      <EmptyState
        size="medium"
        class="flex-1"
        icon="az az-history"
        title="No activity in this period"
        :description="
          widenLabel
            ? 'Nothing happened in the account in the selected period. Select a longer period to see older events.'
            : 'Nothing happened in the account in the last 90 days, the longest period events are kept.'
        "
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
