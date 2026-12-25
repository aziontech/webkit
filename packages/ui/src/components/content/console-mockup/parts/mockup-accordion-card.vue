<script setup lang="ts">
  import IconButton from '../../../action/icon-button/icon-button.vue'
  import Accordion from '../../accordion/index'

  defineOptions({ name: 'MockupAccordionCard' })

  interface Props {
    /** Value the enclosing Accordion opens the card by. */
    value: string
    /** Accessible name of the remove button; empty draws no remove button. */
    removeLabel?: string
  }

  withDefaults(defineProps<Props>(), { removeLabel: '' })

  defineSlots<{
    /** What the card's header says. */
    title(): unknown
    /** What the card shows while it is open. */
    default?(): unknown
  }>()
</script>

<template>
  <Accordion.Item
    :value="value"
    class="rounded-(--shape-card) border"
  >
    <div
      :data-removable="removeLabel ? '' : null"
      class="flex items-center gap-(--spacing-sm) data-removable:pe-(--spacing-md)"
    >
      <div class="min-w-0 flex-1">
        <Accordion.Trigger class="py-(--spacing-sm)">
          <slot name="title" />
        </Accordion.Trigger>
      </div>
      <IconButton
        v-if="removeLabel"
        icon="az az-trash"
        variant="outline"
        size="small"
        :aria-label="removeLabel"
      />
    </div>
    <Accordion.Content
      :padded="false"
      class="overflow-visible! border-t border-(--border-default)"
    >
      <slot />
    </Accordion.Content>
  </Accordion.Item>
</template>
