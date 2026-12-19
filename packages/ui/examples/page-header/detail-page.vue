<script setup>
  import Breadcrumb from '@aziontech/ui/breadcrumb-root'
  import Button from '@aziontech/ui/button'
  import PageHeader from '@aziontech/ui/page-header'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Tabs from '@aziontech/ui/tabs'
  import Tag from '@aziontech/ui/tag'
  import { ref } from 'vue'

  const trail = [{ label: 'Resources', href: '/resources' }, { label: 'acme-store' }]
  const tab = ref('overview')
</script>

<template>
  <PageHeader
    title="acme-store"
    description="Storefront for Acme Inc., served from three regions."
  >
    <template #breadcrumbs>
      <Breadcrumb :items="trail" />
    </template>
    <template #icon>
      <i class="az az-box" />
    </template>
    <template #meta>
      <StatusIndicator
        label="Active"
        severity="success"
      />
      <Tag
        label="production"
        severity="neutral"
        size="small"
      />
    </template>
    <template #actions>
      <Button
        label="Documentation"
        aria-label="Documentation (opens in a new tab)"
        icon="az az-book"
        variant="outline"
        size="medium"
        href="https://example.com/docs/resources"
        target="_blank"
      />
      <Button
        label="Deploy"
        icon="az az-cloud-upload"
        variant="outline"
        size="medium"
      />
    </template>
    <template #tabs>
      <Tabs v-model="tab">
        <Tabs.List>
          <Tabs.Trigger
            value="overview"
            label="Overview"
          />
          <Tabs.Trigger
            value="settings"
            label="Settings"
          />
          <Tabs.Trigger
            value="logs"
            label="Logs"
          />
        </Tabs.List>
      </Tabs>
    </template>
  </PageHeader>
</template>
