<script setup lang="ts">
  import type { DatePickerPanel } from '../../date-picker/composables/use-date-picker-panel'

  defineOptions({ name: 'DateRangeCalendar' })

  defineProps<{
    uid: string
    testId: string
    view: 'calendar' | 'fields'
    calendar: DatePickerPanel | null
  }>()

  const VIEW_SWAP_CLASS =
    'transition-all duration-moderate-01 ease-productive-entrance motion-reduce:transition-none'
</script>

<template>
  <Transition
    :enter-active-class="VIEW_SWAP_CLASS"
    enter-from-class="grid-rows-[0fr] opacity-0"
    enter-to-class="grid-rows-[1fr] opacity-100"
    :leave-active-class="VIEW_SWAP_CLASS"
    leave-from-class="grid-rows-[1fr] opacity-100"
    leave-to-class="grid-rows-[0fr] opacity-0"
  >
    <div
      v-if="view === 'calendar'"
      :id="`${uid}-calendar`"
      key="calendar"
      class="grid"
      :data-testid="`${testId}__calendar`"
    >
      <div class="min-h-0 overflow-hidden">
        <div class="px-(--spacing-md) pt-(--spacing-md) pointer-coarse:pb-(--spacing-xs)">
          <component
            :is="calendar.grid"
            v-if="calendar"
          />
        </div>
      </div>
    </div>
    <div
      v-else
      :id="`${uid}-fields`"
      key="fields"
      class="grid"
      :data-testid="`${testId}__bounds`"
    >
      <div class="min-h-0 overflow-hidden">
        <div class="px-(--spacing-md) pt-(--spacing-md)">
          <component
            :is="calendar.fields"
            v-if="calendar"
            inline-labels
          />
        </div>
      </div>
    </div>
  </Transition>
</template>
