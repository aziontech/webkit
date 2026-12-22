<script setup>
  import AppLayout from '@aziontech/ui/app-layout'
  import IconButton from '@aziontech/ui/icon-button'
  import SidebarMenu from '@aziontech/ui/sidebar-menu-root'
  import Sidebar from '@aziontech/ui/sidebar-root'
  import Tooltip from '@aziontech/ui/tooltip'
  import { ref } from 'vue'

  const open = ref(true)

  const groups = [
    {
      label: 'Build',
      items: [
        {
          id: 'applications',
          label: 'Applications',
          icon: 'az az-applications',
          href: '/applications'
        },
        { id: 'functions', label: 'Functions', icon: 'az az-functions', href: '/functions' },
        { id: 'variables', label: 'Variables', icon: 'az az-variables', href: '/variables' }
      ]
    }
  ]
</script>

<template>
  <div class="h-screen">
    <AppLayout>
      <template #navigation="{ drawer }">
        <Sidebar
          v-if="drawer"
          aria-label="Console"
        >
          <SidebarMenu
            :groups="groups"
            active-key="applications"
            role="presentation"
          />
        </Sidebar>
        <div
          v-else
          class="flex h-full w-(--size-14) flex-col items-center border-e border-(--border-muted) bg-(--bg-surface) py-(--spacing-sm)"
        >
          <Tooltip
            :content="open ? 'Collapse sidebar' : 'Expand sidebar'"
            side="end"
          >
            <IconButton
              :icon="open ? 'az az-panel-left-close' : 'az az-panel-left-open'"
              :aria-label="open ? 'Collapse sidebar' : 'Expand sidebar'"
              :aria-expanded="open"
              variant="ghost"
              size="medium"
              @click="open = !open"
            />
          </Tooltip>
        </div>
      </template>

      <template #navigation-panel>
        <div class="relative flex h-full min-h-0">
          <Sidebar
            v-model:open="open"
            collapsible="column"
            resizable
            aria-label="Console"
          >
            <SidebarMenu
              :groups="groups"
              active-key="applications"
              role="presentation"
            />
          </Sidebar>
        </div>
      </template>

      <template #header="{ compact, openNavigation }">
        <div
          class="flex h-(--height-bar-lg) shrink-0 items-center border-b border-(--border-default) px-(--spacing-md)"
        >
          <IconButton
            v-if="compact"
            icon="az az-menu"
            aria-label="Open navigation"
            variant="outline"
            size="medium"
            @click="openNavigation"
          />
        </div>
      </template>

      <main class="min-w-0 p-(--spacing-lg)">
        <p class="text-body-sm text-(--text-muted)">
          Drag the edge of the sidebar past its minimum to collapse it, and pull the edge of the bar
          to bring it back.
        </p>
      </main>
    </AppLayout>
  </div>
</template>
