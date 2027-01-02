<script setup>
  import DocPager from '@aziontech/ui/doc-pager'

  const onNavigate = (event, page) => page
</script>

<template>
  <DocPager
    :next="{ label: 'Alert', href: '/components/alert' }"
    @navigate="onNavigate"
  />
</template>
