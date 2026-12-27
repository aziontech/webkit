<script setup lang="ts">
  import DetailVersion from '../detail-version.vue'
  import { sampleVersionPage, sampleVersions } from '../sample'

  const versions = sampleVersions.map((entry) =>
    entry.state === 'deployed' ? { ...entry, state: 'ready' as const } : entry
  )
  const reason =
    "The API doesn't say which version Production serves, so no version here is marked Deployed. Deploy this one to be sure it is the one serving."
</script>

<template>
  <DetailVersion
    v-bind="sampleVersionPage"
    version-id="AEO25I38"
    :versions="versions"
    :live-unknown-reason="reason"
    history-open
  />
</template>
