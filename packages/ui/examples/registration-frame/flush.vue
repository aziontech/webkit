<script setup>
  import RegistrationFrame from '@aziontech/ui/registration-frame'
</script>

<template>
  <div>
    <RegistrationFrame>
      <div class="p-(--spacing-lg) text-center text-body-md text-(--text-muted)">Build</div>
    </RegistrationFrame>
    <RegistrationFrame
      flush
      marks="bottom"
    >
      <div class="p-(--spacing-lg) text-center text-body-md text-(--text-muted)">Deploy</div>
    </RegistrationFrame>
  </div>
</template>
