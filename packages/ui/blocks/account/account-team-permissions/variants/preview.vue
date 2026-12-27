<script setup lang="ts">
  import AccountTeamPermissions from '../account-team-permissions.vue'
  import { sampleTeams } from '../sample'
</script>

<template>
  <AccountTeamPermissions :teams="sampleTeams" />
</template>
