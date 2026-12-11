<script setup>
  import placeholderImage from '@aziontech/ui/assets/placeholder-avatar-1.jpg'
  import Avatar from '@aziontech/ui/avatar'
</script>

<template>
  <div class="flex flex-wrap items-end gap-6">
    <div class="flex flex-col items-center gap-(--spacing-xs)">
      <Avatar
        :src="placeholderImage"
        alt="Jane Doe"
        size="large"
      />
      <span class="text-body-xs text-(--text-muted)">Image</span>
    </div>
    <div class="flex flex-col items-center gap-(--spacing-xs)">
      <Avatar
        label="JD"
        size="large"
      />
      <span class="text-body-xs text-(--text-muted)">Initials</span>
    </div>
    <div class="flex flex-col items-center gap-(--spacing-xs)">
      <Avatar
        icon="az az-user"
        size="large"
      />
      <span class="text-body-xs text-(--text-muted)">Icon</span>
    </div>
  </div>
</template>
