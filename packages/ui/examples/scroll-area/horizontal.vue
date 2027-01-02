<script setup>
  import ScrollArea from '@aziontech/ui/scroll-area'

  const regions = [
    'São Paulo',
    'Miami',
    'Frankfurt',
    'Tokyo',
    'Sydney',
    'Mumbai',
    'London',
    'Paris'
  ]
</script>

<template>
  <div class="max-w-(--container-2xs) rounded-(--shape-control) border border-(--border-default)">
    <ScrollArea
      orientation="horizontal"
      aria-label="Regions"
    >
      <ul class="m-0 flex w-max list-none gap-(--spacing-xs) p-(--spacing-sm)">
        <li
          v-for="region in regions"
          :key="region"
          class="rounded-(--shape-control) border border-(--border-default) px-(--spacing-sm) py-(--spacing-xs) text-body-sm whitespace-nowrap text-(--text-default)"
        >
          {{ region }}
        </li>
      </ul>
    </ScrollArea>
  </div>
</template>
