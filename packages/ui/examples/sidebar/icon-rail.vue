<script setup>
  import AppLayout from '@aziontech/ui/app-layout'
  import janeDoeAvatar from '@aziontech/ui/assets/placeholder-avatar-1.jpg'
  import Avatar from '@aziontech/ui/avatar'
  import IconButton from '@aziontech/ui/icon-button'
  import SidebarFooter from '@aziontech/ui/sidebar-footer'
  import SidebarMenuBack from '@aziontech/ui/sidebar-menu-back'
  import SidebarMenuGroup from '@aziontech/ui/sidebar-menu-group'
  import SidebarMenuItem from '@aziontech/ui/sidebar-menu-item'
  import SidebarMenu from '@aziontech/ui/sidebar-menu-root'
  import SidebarMenuSub from '@aziontech/ui/sidebar-menu-sub'
  import SidebarMenuSubContent from '@aziontech/ui/sidebar-menu-sub-content'
  import SidebarMenuSubTrigger from '@aziontech/ui/sidebar-menu-sub-trigger'
  import Sidebar from '@aziontech/ui/sidebar-root'
  import { ref } from 'vue'

  const open = ref(false)
</script>

<template>
  <div class="h-screen">
    <AppLayout>
      <template #navigation="{ drawer }">
        <Sidebar
          :open="drawer || open"
          @update:open="open = $event"
          :collapsible="drawer ? false : 'icon'"
          :shortcut="!drawer"
          aria-label="Console"
        >
          <SidebarMenu role="presentation">
            <SidebarMenuBack />
            <SidebarMenuGroup>
              <SidebarMenuItem
                label="Home"
                icon="az az-home"
                href="/"
                active
              />
              <SidebarMenuItem
                label="Marketplace"
                icon="az az-marketplace"
                href="/marketplace"
              />
            </SidebarMenuGroup>
            <SidebarMenuGroup label="Build">
              <SidebarMenuItem
                label="Applications"
                icon="az az-applications"
                href="/applications"
              />
              <SidebarMenuItem
                label="Variables"
                icon="az az-variables"
                href="/variables"
              />
            </SidebarMenuGroup>
            <SidebarMenuGroup label="Store">
              <SidebarMenuItem
                label="Object Storage"
                icon="az az-object-storage"
                href="/object-storage"
              />
              <SidebarMenuItem
                label="SQL Database"
                icon="az az-sql-database"
                href="/sql-database"
                tag-value="Preview"
              />
            </SidebarMenuGroup>
            <SidebarMenuGroup label="Account">
              <SidebarMenuSub>
                <SidebarMenuSubTrigger
                  label="Settings"
                  icon="az az-settings"
                  type="drill"
                />
                <SidebarMenuSubContent>
                  <SidebarMenuGroup label="Organization">
                    <SidebarMenuItem
                      label="General"
                      href="/settings/general"
                    />
                    <SidebarMenuItem
                      label="Members"
                      href="/settings/members"
                    />
                  </SidebarMenuGroup>
                </SidebarMenuSubContent>
              </SidebarMenuSub>
            </SidebarMenuGroup>
          </SidebarMenu>
          <template #footer="{ rail }">
            <SidebarFooter>
              <div class="flex items-center gap-(--spacing-xs)">
                <Avatar
                  :src="janeDoeAvatar"
                  variant="square"
                  size="small"
                  label="JD"
                  alt="Jane Doe"
                />
                <span
                  v-if="!rail"
                  class="min-w-0 flex-1 truncate text-label-sm text-(--text-default)"
                  >Jane Doe</span
                >
              </div>
            </SidebarFooter>
          </template>
        </Sidebar>
      </template>

      <template #header="{ compact, openNavigation }">
        <div
          v-if="compact"
          class="flex h-(--height-bar-lg) shrink-0 items-center border-b border-(--border-default) px-(--spacing-md)"
        >
          <IconButton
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
          Press Ctrl+B (Cmd+B on macOS) to switch between the icon rail and the full sidebar.
        </p>
      </main>
    </AppLayout>
  </div>
</template>
