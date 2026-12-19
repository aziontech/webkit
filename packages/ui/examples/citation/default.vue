<script setup>
  import Citation from '@aziontech/ui/citation'

  const sources = [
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
      title: 'HTTP caching',
      href: 'https://www.w3.org/Protocols/',
      description:
        'How browsers and shared caches store a response and when they ask the origin again.',
      site: 'W3C',
      publisher: 'World Wide Web Consortium',
      publishedAt: '2022-06-01'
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
      title: '@aziontech/ui',
      href: 'https://www.npmjs.com/package/@aziontech/ui',
      description: 'The Vue components of the Azion design system.',
      site: 'npm',
      publisher: 'aziontech',
      icon: 'az-color az-npm'
    }
  ]
</script>

<template>
  <p class="m-0 max-w-(--container-md) text-body-lg text-(--text-default)">
    A purge reaches every data center in a few seconds
    <Citation
      :indexes="[1]"
      :sources="sources"
    />, and the next request fetches the object from the origin again, unless its
    <code class="text-body-code-lg">Cache-Control</code> header says otherwise
    <Citation
      :indexes="[2, 3, 4]"
      :sources="sources"
    />.
  </p>
</template>
