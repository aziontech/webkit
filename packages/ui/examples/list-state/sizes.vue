<script setup>
  import Button from '@aziontech/ui/button'
  import ListState from '@aziontech/ui/list-state'
  import { ref } from 'vue'

  const query = ref('sao')
</script>

<template>
  <div class="flex w-full flex-col gap-(--layout-group-gap)">
    <div
      class="w-full max-w-(--container-xs) rounded-(--shape-control) border border-(--border-default) p-(--spacing-2xs)"
    >
      <ListState
        size="small"
        filtered
        no-match="No regions match “sao”"
      />
    </div>
    <ListState
      :filtered="query !== ''"
      :count="query ? 0 : 3"
      :no-match="`No regions match “${query}”`"
      no-match-description="Check the spelling or clear the search to see every region."
    >
      <template #no-match-actions>
        <Button
          label="Clear search"
          variant="secondary"
          size="small"
          @click="query = ''"
        />
      </template>
    </ListState>
  </div>
</template>
