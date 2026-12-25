<script setup>
  import NetworkSection from '@aziontech/ui/network-section'
</script>

<template>
  <NetworkSection
    variant="stats"
    anchor="network-figures"
    eyebrow="Region: Earth."
    title="One distributed infrastructure without the complexity of managing, securing and scaling it"
    claims-eyebrow="Built around your users. Distributed around your data."
    :claims="[
      '100+ data centers',
      '100+ Tbps network capacity',
      '30 ms median latency',
      { label: '99.99% uptime SLA', mobile: false }
    ]"
    :stats="[
      { value: '7', suffix: 'x', label: 'faster pages' },
      { value: '90', suffix: '%', label: 'lower cloud costs' },
      { value: '40', suffix: 'x', label: 'more simultaneous connections' },
      { value: '100', suffix: '%', label: 'OWASP Top 10 mitigation' }
    ]"
  />
</template>
