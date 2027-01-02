<script setup lang="ts">
  defineOptions({ name: 'ResourceBuildGitMark' })
</script>

<template>
  <span class="relative flex size-10 items-center justify-center">
    <span
      aria-hidden="true"
      class="absolute left-1/2 top-1/2 size-14 -translate-x-1/2 -translate-y-1/2 rounded-(--shape-card) border border-(--border-strong) bg-(--bg-canvas) opacity-5"
    />
    <span
      aria-hidden="true"
      class="absolute left-1/2 top-1/2 size-12 -translate-x-1/2 -translate-y-1/2 rounded-(--shape-card) border border-(--border-strong) bg-(--bg-canvas) opacity-10"
    />
    <span
      class="relative flex size-10 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface)"
    >
      <i
        class="az az-github text-body-md leading-none text-(--text-default)"
        aria-hidden="true"
      />
    </span>
  </span>
</template>
