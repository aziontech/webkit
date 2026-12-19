<script setup>
  import DocPageHeader from '@aziontech/ui/doc-page-header'
  import DocPager from '@aziontech/ui/doc-pager'
  import Tag from '@aziontech/ui/tag'
</script>

<template>
  <DocPageHeader
    title="ConsoleShowcaseSection"
    description="Show a console screen inside a marketing band, framed like a product window."
    :breadcrumbs="[
      { label: 'Components', href: '/components' },
      { label: 'ConsoleShowcaseSection' }
    ]"
  >
    <template #title-trailing>
      <Tag
        label="Preview"
        severity="info"
        size="small"
      />
    </template>
    <template #actions>
      <DocPager
        :previous="{
          label: 'CompetitorComparisonSection',
          href: '/components/competitor-comparison-section'
        }"
        :next="{ label: 'ContactFormSection', href: '/components/contact-form-section' }"
      />
    </template>
  </DocPageHeader>
</template>
