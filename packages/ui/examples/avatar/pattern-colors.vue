<script setup>
  import Avatar from '@aziontech/ui/avatar'

  const organizations = ['Acme Inc.', 'Acme Labs', 'Acme Store']
  const palette = ['var(--accent)', 'var(--info)', 'var(--success)']
</script>

<template>
  <div class="flex items-center gap-(--spacing-sm)">
    <Avatar
      v-for="name in organizations"
      :key="name"
      :label="name"
      :colors="palette"
      pattern="marble"
      variant="square"
      size="large"
    />
  </div>
</template>
