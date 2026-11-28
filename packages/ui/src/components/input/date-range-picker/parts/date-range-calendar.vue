<script setup lang="ts">
  import type { DatePickerPanel } from '../../date-picker/composables/use-date-picker-panel'

  defineOptions({ name: 'DateRangeCalendar' })

  defineProps<{
    uid: string
    testId: string
    view: 'calendar' | 'fields'
    calendar: DatePickerPanel | null
  }>()
</script>

<template>
  <div
    v-if="view === 'calendar'"
    :id="`${uid}-calendar`"
    class="px-(--spacing-sm) pt-(--spacing-sm)"
    :data-testid="`${testId}__calendar`"
  >
    <div class="mx-auto w-fit">
      <component
        :is="calendar.grid"
        v-if="calendar"
      />
    </div>
  </div>
  <div
    v-else
    :id="`${uid}-fields`"
    class="px-(--spacing-sm) pt-(--spacing-sm)"
    :data-testid="`${testId}__bounds`"
  >
    <component
      :is="calendar.fields"
      v-if="calendar"
      inline-labels
    />
  </div>
</template>
