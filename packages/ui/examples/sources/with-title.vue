<script setup>
  import Sources from '@aziontech/ui/sources'
  import { ref } from 'vue'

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
      cited: false
    }
  ]

  const open = ref(false)
</script>

<template>
  <div class="flex w-full max-w-(--container-md) flex-col gap-(--spacing-sm)">
    <p class="m-0 text-body-md text-(--text-default)">
      Run a purge from Real-Time Purge or the Azion CLI. It reaches every data center in a few
      seconds, and the next request fetches the object from the origin again.
    </p>
    <Sources
      v-model:open="open"
      :items="items"
      title="Searched 4 pages"
    />
  </div>
</template>
