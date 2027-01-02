<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Skeleton from '@aziontech/ui/skeleton'

  export interface TemplateLoadingSectionProps {
    /** How many skeleton tiles the section holds. */
    tiles: number
  }

  defineProps<TemplateLoadingSectionProps>()
</script>

<template>
  <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
    <Skeleton
      width="6rem"
      height="1rem"
    />
    <ul
      class="m-0 grid list-none grid-cols-1 gap-(--spacing-md) p-0 @xl/templates:grid-cols-2 @4xl/templates:grid-cols-3 @7xl/templates:grid-cols-4"
    >
      <li
        v-for="tile in tiles"
        :key="tile"
        class="flex min-w-0"
      >
        <Card class="w-full">
          <template #default>
            <div class="flex flex-col items-start gap-(--spacing-md)">
              <Skeleton
                width="2.5rem"
                height="2.5rem"
              />
              <div class="flex w-full flex-col gap-(--spacing-xs)">
                <Skeleton
                  width="60%"
                  height="1rem"
                />
                <Skeleton height="0.875rem" />
                <Skeleton
                  width="80%"
                  height="0.875rem"
                />
              </div>
              <Skeleton
                width="4rem"
                height="1.25rem"
              />
            </div>
          </template>
        </Card>
      </li>
    </ul>
  </div>
</template>
