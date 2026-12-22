<script setup lang="ts">
  import Link from '@aziontech/ui/link'

  defineProps<{ links: { label: string; href: string }[] }>()
</script>

<template>
  <span
    v-for="link in links"
    :key="link.href"
    class="relative flex items-center pointer-coarse:min-h-(--height-touch)"
  >
    <Link
      :href="link.href"
      inline
      >{{ link.label
      }}<span
        aria-hidden="true"
        data-slot="touch-target"
        class="absolute inset-x-0 -inset-y-0.5 pointer-coarse:inset-x-[min(0rem,calc(50%-22px))] pointer-coarse:inset-y-0"
    /></Link>
  </span>
</template>
