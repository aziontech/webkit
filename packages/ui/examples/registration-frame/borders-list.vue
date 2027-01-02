<script setup>
  import RegistrationFrame from '@aziontech/ui/registration-frame'
</script>

<template>
  <RegistrationFrame :borders="['top', 'start']">
    <div class="p-(--spacing-lg) text-center text-body-md text-(--text-muted)">
      A grid cell ruled on its top and start sides
    </div>
  </RegistrationFrame>
</template>
