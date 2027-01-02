<script setup>
  import RegistrationFrame from '@aziontech/ui/registration-frame'
</script>

<template>
  <RegistrationFrame :marks="['top-start', 'bottom-end']">
    <div class="p-(--spacing-lg) text-center text-body-md text-(--text-muted)">
      Two opposite corners of a framed card
    </div>
  </RegistrationFrame>
</template>
