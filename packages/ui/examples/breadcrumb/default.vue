<script setup>
  import Breadcrumb from '@aziontech/ui/breadcrumb-root'

  const items = [
    { label: 'Home', href: '/' },
    { label: 'Resources', href: '/resources' },
    { label: 'web-app', href: '/resources/web-app' },
    { label: 'Rules', href: '/resources/web-app/rules' },
    { label: 'Edit rule', active: true }
  ]
</script>

<template>
  <Breadcrumb
    :items="items"
    class="max-w-[42.5rem]"
  />
</template>
