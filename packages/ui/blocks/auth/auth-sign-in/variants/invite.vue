<script setup lang="ts">
  import AcceptInvite from '../accept-invite.vue'
  import { sampleInvitation } from '../sample'
</script>

<template>
  <AcceptInvite
    :invitation="sampleInvitation"
    sign-in-href="/login"
  />
</template>
