<script setup>
  import SearchTrigger from '@aziontech/ui/search-trigger'
  import { useId } from 'vue'

  const reason = 'Search is available once the docs finish indexing.'
  const reasonId = useId()
</script>

<template>
  <div class="flex flex-wrap items-center gap-(--spacing-sm)">
    <SearchTrigger
      disabled
      :disabled-reason="reason"
      :aria-describedby="reasonId"
    />
    <p
      :id="reasonId"
      class="text-body-sm text-(--text-muted)"
    >
      {{ reason }}
    </p>
  </div>
</template>
