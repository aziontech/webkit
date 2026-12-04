<script setup>
  import SearchTrigger from '@aziontech/ui/search-trigger'
  import { ref } from 'vue'

  /** Layout demo: no Command is mounted, so the triggers take no shortcut and only report the press. */
  const opened = ref('')
</script>

<template>
  <div class="flex flex-col gap-(--spacing-md)">
    <div class="flex flex-col gap-(--spacing-xs)">
      <p class="text-label-sm text-(--text-muted)">Narrow container: collapsed to the icon</p>
      <div
        class="@container w-(--container-3xs) rounded-(--shape-control) border border-(--border-default) p-(--spacing-sm)"
      >
        <SearchTrigger
          collapsible
          shortcut=""
          @open="opened = 'Narrow trigger'"
        />
      </div>
    </div>
    <div class="flex flex-col gap-(--spacing-xs)">
      <p class="text-label-sm text-(--text-muted)">Wide container: the full search field</p>
      <div
        class="@container w-full max-w-(--container-3xl) rounded-(--shape-control) border border-(--border-default) p-(--spacing-sm)"
      >
        <SearchTrigger
          collapsible
          label="Search docs"
          shortcut=""
          @open="opened = 'Wide trigger'"
        />
      </div>
    </div>
    <p
      class="text-body-sm text-(--text-muted)"
      role="status"
      data-testid="search-trigger-collapsible__opened"
    >
      {{ opened ? `Opened: ${opened}` : '' }}
    </p>
  </div>
</template>
