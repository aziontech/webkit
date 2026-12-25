<script setup>
  import DocPager from '@aziontech/ui/doc-pager'

  const onNavigate = (event, page) => page
</script>

<template>
  <DocPager
    :previous="{ label: 'Avatar', href: '/components/avatar' }"
    :next="{ label: 'ButtonGroup', href: '/components/button-group' }"
    @navigate="onNavigate"
  />
</template>
