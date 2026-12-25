<script setup lang="ts">
  import Card from '@aziontech/ui/card'

  export interface AuthCardProps {
    /** Widens the card for a body that lists details, such as the scopes an app asks for. */
    wide?: boolean
  }

  withDefaults(defineProps<AuthCardProps>(), { wide: false })

  defineSlots<{
    /** What the card holds, padding included. */
    default(): unknown
  }>()
</script>

<template>
  <div class="flex w-full flex-col items-center">
    <div
      :data-wide="wide || null"
      class="w-full max-w-(--container-sm) data-[wide]:max-w-(--container-md)"
    >
      <Card
        class="w-full"
        :padded="false"
      >
        <template #default>
          <slot />
        </template>
      </Card>
    </div>
  </div>
</template>
