<script setup lang="ts">
  import ConsoleLayoutRoot, { type ConsoleLayoutNavGroup } from '@aziontech/ui/console-layout-root'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'
  import { ref } from 'vue'

  const navigation: ConsoleLayoutNavGroup[] = [
    {
      id: 'overview',
      label: 'Overview',
      icon: 'az az-layout-grid',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: 'az az-chart-bar', href: '/' },
        { id: 'activity-feed', label: 'Activity Feed', icon: 'az az-wave-pulse', href: '/activity' }
      ]
    },
    {
      id: 'build',
      label: 'Build',
      icon: 'az az-build-pillar',
      items: [
        {
          id: 'applications',
          label: 'Applications',
          icon: 'az az-applications',
          href: '/applications'
        },
        { id: 'functions', label: 'Functions', icon: 'az az-functions', href: '/functions' }
      ]
    },
    {
      id: 'secure',
      label: 'Secure',
      icon: 'az az-secure-pillar',
      items: [
        { id: 'firewall', label: 'Firewall', icon: 'az az-firewall', href: '/firewall' },
        { id: 'edge-dns', label: 'Edge DNS', icon: 'az az-edge-dns', href: '/edge-dns' }
      ]
    },
    { id: 'ai', label: 'AI', icon: 'az az-ask-azion', items: [] },
    {
      id: 'settings',
      label: 'Settings',
      icon: 'az az-settings',
      pinned: true,
      items: [
        { id: 'general', label: 'General', icon: 'az az-sliders-horizontal', href: '/settings' },
        { id: 'users', label: 'Users', icon: 'az az-users', href: '/settings/users' }
      ]
    }
  ]

  const navigationOpen = ref(true)
  const activityKey = ref('')
</script>

<template>
  <ConsoleLayoutRoot
    v-model:navigation-open="navigationOpen"
    v-model:activity-key="activityKey"
    :navigation="navigation"
    active-key="functions"
    :account="{ name: 'Jane Doe', email: 'jane.doe@example.com' }"
    activity-bar
  >
    <template #activity-panel>
      <EmptyState
        title="No chats yet"
        description="Ask the agent about your applications."
        size="small"
      />
    </template>

    <div class="layout-boundary">
      <div class="layout-column">
        <PageHeader
          title="Functions"
          description="Code that runs on every request."
        />
      </div>
    </div>
  </ConsoleLayoutRoot>
</template>
