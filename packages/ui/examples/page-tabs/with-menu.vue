<script setup>
  import Button from '@aziontech/ui/button'
  import PageTabs from '@aziontech/ui/page-tabs'
  import Tabs from '@aziontech/ui/tabs'
  import { ref } from 'vue'

  const activeTab = ref('overview')
  const tabs = [
    { value: 'overview', label: 'Overview' },
    { value: 'deployments', label: 'Deployments' },
    { value: 'settings', label: 'Settings' }
  ]
  const menu = [
    { value: 'copy-url', label: 'Copy URL', icon: 'az az-copy' },
    {
      value: 'events',
      label: 'View in Events',
      icon: 'az az-real-time-events',
      href: '#events'
    }
  ]
</script>

<template>
  <PageTabs
    v-model="activeTab"
    :menu="menu"
    menu-label="Resource actions"
  >
    <Tabs.Trigger
      v-for="tab in tabs"
      :key="tab.value"
      :value="tab.value"
      :label="tab.label"
    />
    <template #actions>
      <Button
        label="Deploy"
        variant="outline"
        size="medium"
        icon="az az-cloud-upload"
      />
    </template>
  </PageTabs>
</template>
