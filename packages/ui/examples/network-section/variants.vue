<script setup>
  import dafitiExtendedMono from '@aziontech/ui/assets/dafiti-extended-mono.svg'
  import fourbankExtendedReversed from '@aziontech/ui/assets/fourbank-extended-reversed.svg'
  import madeiramadeiraExtendedReversed from '@aziontech/ui/assets/madeiramadeira-extended-reversed.svg'
  import rennerExtendedColor from '@aziontech/ui/assets/renner-extended-color.svg'
  import NetworkSection from '@aziontech/ui/network-section'
</script>

<template>
  <div class="flex flex-col gap-(--spacing-xl)">
    <NetworkSection
      variant="outcomes"
      eyebrow="Region: Earth."
      title="One distributed infrastructure without the complexity of managing, securing and scaling it"
      claims-eyebrow="Built around your users. Distributed around your data."
      :claims="[
        '100+ data centers',
        '100+ Tbps network capacity',
        '30 ms median latency',
        '99.99% uptime SLA'
      ]"
      :outcomes="[
        {
          logo: dafitiExtendedMono,
          logoAlt: 'Dafiti',
          logoTreatment: 'monochrome',
          text: '86% faster load times, with a 45% cost reduction in data transfer.',
          highlights: ['86% faster load times', '45% cost reduction']
        },
        {
          logo: madeiramadeiraExtendedReversed,
          logoAlt: 'MadeiraMadeira',
          logoTreatment: 'monochrome',
          text: '90% lower cloud costs and faster applications at scale.',
          highlights: ['90% lower cloud costs']
        },
        {
          logo: rennerExtendedColor,
          logoAlt: 'Renner',
          logoTreatment: 'color',
          text: '67% saved on data transfer, even during massive traffic spikes.',
          highlights: ['67% saved']
        },
        {
          logo: fourbankExtendedReversed,
          logoAlt: 'Fourbank',
          logoTreatment: 'monochrome',
          text: 'DDoS mitigated on applications and APIs, with a programmable security layer.',
          highlights: ['DDoS mitigated']
        }
      ]"
    />
    <NetworkSection
      variant="benefits"
      eyebrow="Region: Earth."
      title="One distributed infrastructure without the complexity of managing, securing and scaling it"
      claims-eyebrow="Built around your users. Distributed around your data."
      :claims="[
        '100+ data centers',
        '100+ Tbps network capacity',
        '30 ms median latency',
        '99.99% uptime SLA'
      ]"
      :benefits="[
        {
          icon: 'az az-globe',
          title: 'Global resilience beyond anycast',
          description:
            'Azion\'s software-defined global router steers traffic around failures and network degradation faster than ' +
            'BGP can reconverge. Always-on DDoS protection across 100+ data centers worldwide.'
        },
        {
          icon: 'az az-stopwatch',
          title: 'Low latency everywhere',
          description:
            'Compute, AI, databases, and security run in every data center, close to your users. Median global latency stays under 30 ms, with a built-in CDN and tiered caching for every app.'
        },
        {
          icon: 'az az-move-vertical',
          title: 'Zero-ops autoscaling and failover',
          description:
            'Absorbs any traffic spike with no cold starts, instantly scaling from zero to millions. No capacity planning, ' +
            'no provisioning. Scale-to-zero with no idle costs: you pay only for what you run.'
        }
      ]"
    />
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
    <NetworkSection
      variant="globe"
      eyebrow="Region: Earth."
      title="One network, close to every user"
      description="Compute, AI, data and security run on 100+ data centers worldwide, so every request is answered near the person who made it."
      :benefits="[
        {
          icon: 'az az-globe',
          title: 'Global resilience beyond anycast',
          description: 'Traffic is steered around failures faster than BGP can reconverge.'
        },
        {
          icon: 'az az-stopwatch',
          title: 'Low latency everywhere',
          description: 'Compute, AI, databases and security run close to your users.'
        },
        {
          icon: 'az az-move-vertical',
          title: 'Zero-ops autoscaling and failover',
          description: 'Absorbs any traffic spike with no cold starts and no capacity planning.'
        }
      ]"
    />
  </div>
</template>
