<script setup lang="ts">
  import AcceptInvite from '../accept-invite.vue'
  import { expiredInvitation } from '../sample'
</script>

<template>
  <AcceptInvite
    :invitation="expiredInvitation"
    sign-in-href="/login"
  />
</template>
