<script setup>
  import Sources from '@aziontech/ui/sources'

  const items = [
    {
      title: 'Real-Time Purge',
      href: 'https://www.azion.com/en/documentation/products/cache/real-time-purge/',
      description: 'Removes a cached object from every data center in a few seconds.',
      site: 'Azion',
      icon: 'az az-azion text-(--primary)',
      publisher: 'Azion Technologies',
      publishedAt: '2026-03-02'
    },
    {
      title: 'aziontech/azion: the Azion command line',
      href: 'https://github.com/aziontech/azion',
      description: 'Purge URLs, wildcards and cache keys from a terminal.',
      site: 'GitHub',
      icon: 'az-color az-github',
      publisher: 'aziontech'
    },
    {
      title: 'HTTP caching',
      href: 'https://www.w3.org/Protocols/',
      description:
        'How browsers and shared caches store a response and when they ask the origin again.',
      site: 'W3C',
      publisher: 'World Wide Web Consortium',
      publishedAt: '2022-06-01'
    },
    {
      title: '@aziontech/ui',
      href: 'https://www.npmjs.com/package/@aziontech/ui',
      description: 'The Vue components of the Azion design system.',
      site: 'npm',
      icon: 'az-color az-npm',
      cited: false
    }
  ]
</script>

<template>
  <div class="w-full max-w-(--container-md)">
    <Sources
      :items="items"
      default-open
    />
  </div>
</template>
