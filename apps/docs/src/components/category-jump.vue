<script setup lang="ts">
  import { messages } from '../lib/i18n'

  defineProps<{ groups: { id: string; label: string; count: number }[] }>()

  const t = messages
</script>

<template>
  <nav
    v-if="groups.length > 1"
    :aria-label="t.jumpToCategory"
    class="-mx-(--spacing-md) overflow-x-auto overscroll-x-none border-b border-(--border-default) bg-(--bg-canvas) px-(--spacing-md) py-(--spacing-xs) md:sticky md:top-14 md:z-10 md:overflow-visible lg:-mx-(--spacing-xl) lg:px-(--spacing-xl)"
  >
    <ul class="flex gap-(--spacing-2xs) md:flex-wrap">
      <li
        v-for="group in groups"
        :key="group.id"
        class="shrink-0"
      >
        <a
          :href="`#category-${group.id}`"
          data-docs-category-chip
          class="relative inline-flex min-h-(--height-control-md) items-center gap-(--spacing-2xs) rounded-(--shape-button) border border-(--border-default) px-(--spacing-xs) text-label-sm whitespace-nowrap text-(--text-default) transition-colors duration-fast-02 ease-productive-entrance hover:bg-(--bg-hover) focus-ring motion-reduce:transition-none"
        >
          {{ group.label }}
          <span class="text-body-xs text-(--text-muted)">{{ group.count }}</span>
          <span
            class="absolute inset-x-0 inset-y-[min(0rem,calc(50%-22px))] hidden pointer-coarse:block"
            data-slot="touch-target"
            aria-hidden="true"
          />
        </a>
      </li>
    </ul>
  </nav>
</template>
