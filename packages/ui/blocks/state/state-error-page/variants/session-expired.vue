<script setup lang="ts">
  import Button from '@aziontech/ui/button'

  import { sampleErrorReference } from '../sample'
  import StateErrorPage from '../state-error-page.vue'
</script>

<template>
  <StateErrorPage
    v-bind="sampleErrorReference"
    :code="401"
    error-code="SESSION_EXPIRED"
    title="Your session expired"
    description="For your security you were signed out after 12 hours. Sign in again to go back to this page."
  >
    <template #actions>
      <Button
        label="Sign in"
        variant="secondary"
        size="medium"
        icon="az az-log-in"
        href="/sign-in"
      />
    </template>
  </StateErrorPage>
</template>
