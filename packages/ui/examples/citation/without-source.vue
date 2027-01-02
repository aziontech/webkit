<script setup>
  import Citation from '@aziontech/ui/citation'

  const sources = [
    {
      title: 'Real-Time Purge',
      href: 'https://www.azion.com/en/documentation/products/cache/real-time-purge/',
      site: 'Azion',
      icon: 'az az-azion text-(--primary)',
      publisher: 'Azion Technologies',
      publishedAt: '2026-03-02'
    }
  ]
</script>

<template>
  <p class="m-0 max-w-(--container-md) text-body-lg text-(--text-default)">
    A purge reaches every data center in a few seconds
    <Citation
      :indexes="[1]"
      :sources="sources"
    />. Cached objects keep their time to live until the purge reaches them
    <Citation
      :indexes="[2]"
      :sources="sources"
    />.
  </p>
</template>
