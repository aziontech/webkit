<script setup>
  import DocPreviousNext from '@aziontech/ui/doc-previous-next'

  const onNavigate = (event, page) => page
</script>

<template>
  <DocPreviousNext
    :previous="{ label: 'Deploy an application', href: '/docs/deploy' }"
    :next="{ label: 'Bind a domain', href: '/docs/domains' }"
    @navigate="onNavigate"
  />
</template>
