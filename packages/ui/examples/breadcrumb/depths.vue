<script setup>
  import Breadcrumb from '@aziontech/ui/breadcrumb-root'

  const single = [{ label: 'Resources', active: true }]
  const two = [
    { label: 'Resources', href: '/resources' },
    { label: 'web-app', active: true }
  ]
  const full = [
    { label: 'Home', href: '/' },
    { label: 'Resources', href: '/resources' },
    { label: 'web-app', href: '/resources/web-app' },
    { label: 'Rules', href: '/resources/web-app/rules' },
    { label: 'Edit rule', active: true }
  ]
</script>

<template>
  <div class="flex flex-col gap-(--spacing-md) max-w-[42.5rem]">
    <Breadcrumb :items="single" />
    <Breadcrumb :items="two" />
    <Breadcrumb :items="full" />
  </div>
</template>
