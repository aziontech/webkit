<script setup>
  import RegistrationFrame from '@aziontech/ui/registration-frame'
</script>

<template>
  <div class="flex flex-col gap-(--spacing-xl)">
    <RegistrationFrame marks="all">
      <div class="p-(--spacing-lg) text-center text-body-md text-(--text-muted)">marks="all"</div>
    </RegistrationFrame>
    <RegistrationFrame marks="top">
      <div class="p-(--spacing-lg) text-center text-body-md text-(--text-muted)">
        marks="top" — both top corners
      </div>
    </RegistrationFrame>
    <RegistrationFrame marks="start">
      <div class="p-(--spacing-lg) text-center text-body-md text-(--text-muted)">
        marks="start" — both start corners
      </div>
    </RegistrationFrame>
    <RegistrationFrame marks="top-end">
      <div class="p-(--spacing-lg) text-center text-body-md text-(--text-muted)">
        marks="top-end" — one corner
      </div>
    </RegistrationFrame>
    <RegistrationFrame :marks="['top-start', 'bottom-end']">
      <div class="p-(--spacing-lg) text-center text-body-md text-(--text-muted)">
        :marks="['top-start', 'bottom-end']" — an explicit list
      </div>
    </RegistrationFrame>
    <RegistrationFrame marks="none">
      <div class="p-(--spacing-lg) text-center text-body-md text-(--text-muted)">marks="none"</div>
    </RegistrationFrame>
  </div>
</template>
