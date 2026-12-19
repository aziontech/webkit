<script setup>
  import DocPager from '@aziontech/ui/doc-pager'

  const onNavigate = (event, page) => page
</script>

<template>
  <DocPager
    :previous="{ label: 'Tooltip', href: '/components/tooltip' }"
    @navigate="onNavigate"
  />
</template>
