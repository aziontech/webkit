<script setup>
  import SearchTrigger from '@aziontech/ui/search-trigger'
</script>

<template>
  <div class="flex flex-col gap-(--spacing-md)">
    <div class="flex flex-col gap-(--spacing-xs)">
      <p class="text-label-sm text-(--text-muted)">Narrow container: collapsed to the icon</p>
      <div
        class="@container w-(--container-3xs) rounded-(--shape-control) border border-(--border-default) p-(--spacing-sm)"
      >
        <SearchTrigger collapsible />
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
        />
      </div>
    </div>
  </div>
</template>
