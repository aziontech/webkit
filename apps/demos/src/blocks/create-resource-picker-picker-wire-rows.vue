<script setup lang="ts">
  import Item from '@aziontech/ui/item'
  import Skeleton from '@aziontech/ui/skeleton'

  export interface PickerWireRowsProps {
    /** How many skeleton rows stand in for the page that is loading. */
    count: number
  }

  defineProps<PickerWireRowsProps>()

  const wireWidths = ['62%', '48%', '70%', '54%', '44%']
  const wireSubWidths = ['84%', '66%', '78%', '58%', '72%']
</script>

<template>
  <Item
    v-for="index in count"
    :key="'wire-' + index"
    size="small"
    aria-hidden="true"
  >
    <Item.Media>
      <Skeleton
        variant="rectangle"
        width="2rem"
        height="2rem"
      />
    </Item.Media>
    <Item.Content>
      <div class="flex flex-col gap-(--spacing-xs)">
        <Skeleton
          :width="wireWidths[(index - 1) % wireWidths.length]"
          height="0.875rem"
        />
        <Skeleton
          :width="wireSubWidths[(index - 1) % wireSubWidths.length]"
          height="0.75rem"
        />
      </div>
    </Item.Content>
  </Item>
</template>
