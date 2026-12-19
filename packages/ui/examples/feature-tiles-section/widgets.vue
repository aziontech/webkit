<script setup>
  import FeatureTilesSection from '@aziontech/ui/feature-tiles-section'
</script>

<template>
  <FeatureTilesSection
    variant="artwork"
    eyebrow="Why Azion"
    title="From commit to observability, on one platform"
    description="Build, ship, and run an application on the same platform that serves it."
    :tiles="[
      {
        widget: 'workload-deploy',
        title: 'Build at AI speed.',
        description: 'Go from commit to a live URL in minutes, and roll back without a rebuild.'
      },
      {
        widget: 'waf-threat',
        title: 'Secure by default.',
        description:
          'Every workload runs isolated, with WAF and rate limits from the first request.'
      },
      {
        widget: 'load-balancer-origins',
        title: 'No ops required.',
        description: 'Traffic fails over between origins on its own, with no servers to manage.'
      },
      {
        widget: 'real-time-metrics-panel',
        title: 'Faster and more efficient workloads.',
        description: 'Watch latency and errors drop as requests are served close to users.'
      }
    ]"
  />
</template>
