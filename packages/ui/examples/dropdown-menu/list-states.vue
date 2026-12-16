<script setup>
  import Button from '@aziontech/ui/button'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { computed, ref } from 'vue'

  const workspaces = [
    { value: 'production', label: 'production' },
    { value: 'staging', label: 'staging' },
    { value: 'docs-site', label: 'docs-site' },
    { value: 'acme-store', label: 'acme-store' }
  ]

  const states = [
    { label: 'Loading', value: 'loading' },
    { label: 'Failed', value: 'error' },
    { label: 'Empty', value: 'empty' },
    { label: 'More to load', value: 'more' }
  ]

  const state = ref('more')
  const shown = ref(2)

  const items = computed(() => (state.value === 'more' ? workspaces.slice(0, shown.value) : []))

  const loadMore = () => {
    shown.value = workspaces.length
  }

  const retry = () => {
    state.value = 'more'
  }
</script>

<template>
  <div class="flex flex-col items-start gap-(--spacing-md)">
    <ToggleGroup
      v-model="state"
      :options="states"
      aria-label="Menu state"
    />
    <DropdownMenu
      :items="items"
      :loading="state === 'loading'"
      :error="state === 'error' ? 'Could not load the workspaces.' : ''"
      :more-rows="state === 'more' && shown < workspaces.length"
      :more-count="workspaces.length - shown"
      empty-title="No workspaces yet."
      @retry="retry"
      @load-more="loadMore"
    >
      <DropdownMenu.Trigger>
        <Button variant="secondary">Switch workspace</Button>
      </DropdownMenu.Trigger>
    </DropdownMenu>
  </div>
</template>
