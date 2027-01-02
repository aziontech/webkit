<script setup>
  import ArtifactPreview from '@aziontech/ui/artifact-preview'

  const files = [
    {
      title: 'top-orders.sql',
      description: 'Ten biggest orders of the last 7 days',
      meta: '12 lines, SQL',
      icon: 'az az-sql'
    },
    {
      title: 'cache-rules.json',
      description: 'Cache settings for storefront',
      meta: '1 KB, JSON',
      icon: 'az az-json'
    },
    {
      title: 'requests-by-country.csv',
      description: 'Requests and hit ratio per country',
      meta: '48 KB, 212 rows',
      icon: 'az az-table'
    },
    {
      title: 'incident-report.md',
      description: 'Origin timeout on shop.example.com',
      meta: '3 KB, Markdown',
      icon: 'az az-markdown'
    },
    {
      title: 'purge-cache.ts',
      description: 'Purges a list of URLs through the API',
      meta: '2 KB, TypeScript',
      icon: 'az az-code'
    },
    {
      title: 'traffic-by-hour.png',
      description: 'Requests per hour, last 24 hours',
      meta: '84 KB, PNG',
      icon: 'az az-image'
    },
    {
      title: 'invoice-2026-11.pdf',
      description: 'Acme Inc., November 2026',
      meta: '120 KB, PDF',
      icon: 'az az-file-pdf'
    }
  ]
</script>

<template>
  <ul class="m-0 flex w-full max-w-(--container-3xl) list-none flex-col gap-(--spacing-xs) p-0">
    <li
      v-for="file in files"
      :key="file.title"
    >
      <ArtifactPreview
        :title="file.title"
        :description="file.description"
        :meta="file.meta"
        :icon="file.icon"
        :download-href="`https://example.com/files/${file.title}`"
      />
    </li>
  </ul>
</template>
