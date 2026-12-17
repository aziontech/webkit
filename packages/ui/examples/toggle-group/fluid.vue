<script setup>
  import ToggleGroup from '@aziontech/ui/toggle-group'

  const options = [
    { label: 'Create a new repository', value: 'new' },
    { label: 'Use an existing repository', value: 'existing' }
  ]
</script>

<template>
  <div class="w-full max-w-(--container-lg)">
    <ToggleGroup
      :options="options"
      default-value="new"
      aria-label="Repository"
      fluid
    />
  </div>
</template>
