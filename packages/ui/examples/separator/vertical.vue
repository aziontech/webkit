<script setup>
  import Separator from '@aziontech/ui/separator'
</script>

<template>
  <div class="flex h-6 items-stretch gap-(--spacing-sm) text-body-sm">
    <span class="self-center text-(--text-default)">acme-store</span>
    <Separator orientation="vertical" />
    <span class="self-center text-(--text-muted)">Production</span>
    <Separator orientation="vertical" />
    <span class="self-center text-(--text-muted)">main</span>
  </div>
</template>
