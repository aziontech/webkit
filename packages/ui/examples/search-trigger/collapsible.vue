<script setup>
  import SearchTrigger from '@aziontech/ui/search-trigger'
  import { ref } from 'vue'

  const opened = ref('')
</script>

<template>
  <div class="flex flex-col gap-(--spacing-md)">
    <div class="flex flex-col gap-(--spacing-xs)">
      <p class="text-label-sm text-(--text-muted)">
        Container narrower than 47rem: folded to the magnifier
      </p>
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
      <p class="text-label-sm text-(--text-muted)">
        Container 47rem or wider: the full search field
      </p>
      <div
        class="overflow-hidden rounded-(--shape-control) border border-(--border-default) p-(--spacing-sm)"
      >
        <div class="@container w-full min-w-(--container-2xl)">
          <SearchTrigger
            collapsible
            label="Search docs"
            shortcut=""
            @open="opened = 'Wide trigger'"
          />
        </div>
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
