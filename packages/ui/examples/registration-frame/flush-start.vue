<script setup>
  import RegistrationFrame from '@aziontech/ui/registration-frame'
</script>

<template>
  <div class="flex">
    <RegistrationFrame class="flex-1">
      <div class="p-(--spacing-lg) text-center text-body-md text-(--text-muted)">Compute</div>
    </RegistrationFrame>
    <RegistrationFrame
      flush="start"
      marks="end"
      class="flex-1"
    >
      <div class="p-(--spacing-lg) text-center text-body-md text-(--text-muted)">Storage</div>
    </RegistrationFrame>
  </div>
</template>
