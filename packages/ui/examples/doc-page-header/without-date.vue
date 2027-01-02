<script setup>
  import DocPageHeader from '@aziontech/ui/doc-page-header'
</script>

<template>
  <DocPageHeader
    title="Deploy an application"
    description="Go from a template to a live application in a few clicks."
    :meta-actions="[
      {
        value: 'copy',
        label: 'Copy as Markdown',
        icon: 'az az-copy',
        tip: 'Copy this page as Markdown, ready to paste into an assistant.'
      },
      {
        value: 'markdown',
        label: 'View as Markdown',
        icon: 'az az-eye',
        tip: 'Open this page as plain Markdown in a new tab.'
      }
    ]"
  />
</template>
