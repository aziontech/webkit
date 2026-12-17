<script setup>
  import Avatar from '@aziontech/ui/avatar'

  const organizations = ['Acme Inc.', 'Acme Labs', 'Acme Store']
</script>

<template>
  <div class="flex items-center gap-(--spacing-sm)">
    <Avatar
      v-for="name in organizations"
      :key="name"
      :label="name"
      pattern="marble"
      variant="square"
      size="large"
    />
  </div>
</template>
