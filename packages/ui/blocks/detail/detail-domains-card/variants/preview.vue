<script setup lang="ts">
  import DetailDomainsCard from '../detail-domains-card.vue'
  import { sampleDomains } from '../sample'
</script>

<template>
  <DetailDomainsCard :domains="sampleDomains" />
</template>
