<script setup>
  import DocPageHeader from '@aziontech/ui/doc-page-header'
  import DocPager from '@aziontech/ui/doc-pager'
</script>

<template>
  <DocPageHeader
    title="CompetitorComparisonSection"
    description="Set a product against the alternatives, row by row, on a marketing page."
    :breadcrumbs="[
      { label: 'Components', href: '/components' },
      { label: 'CompetitorComparisonSection' }
    ]"
  >
    <template #actions>
      <DocPager
        :previous="{ label: 'ClientQuotesSection', href: '/components/client-quotes-section' }"
        :next="{ label: 'ConsoleShowcaseSection', href: '/components/console-showcase-section' }"
      />
    </template>
  </DocPageHeader>
</template>
