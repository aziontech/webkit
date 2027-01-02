<script setup lang="ts">
  import CreateReleaseImpact from '../create-release-impact.vue'
  import { sampleImpact, sampleResources } from '../sample'
</script>

<template>
  <CreateReleaseImpact
    :resources="sampleResources"
    :impact="sampleImpact"
    deploy-error="edge-policy was refused: a rule points at an integration that does not exist."
    failed-resource="edge-policy"
    failed-reason="A rule points at an integration that does not exist. Pick another version, or fix the rule and build a new one."
  />
</template>
