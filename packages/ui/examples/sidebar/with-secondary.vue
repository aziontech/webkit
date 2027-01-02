<script setup>
  import AppLayout from '@aziontech/ui/app-layout'
  import janeDoeAvatar from '@aziontech/ui/assets/placeholder-avatar-1.jpg'
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import IconButton from '@aziontech/ui/icon-button'
  import Progress from '@aziontech/ui/progress'
  import SidebarFooter from '@aziontech/ui/sidebar-footer'
  import SidebarMenuGroup from '@aziontech/ui/sidebar-menu-group'
  import SidebarMenuItem from '@aziontech/ui/sidebar-menu-item'
  import SidebarMenu from '@aziontech/ui/sidebar-menu-root'
  import Sidebar from '@aziontech/ui/sidebar-root'
  import Tooltip from '@aziontech/ui/tooltip'
  import { ref } from 'vue'

  const open = ref(true)
  const requests = { used: 8.4, included: 10 }
  const share = Math.round((requests.used / requests.included) * 100)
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
            <SidebarMenuGroup>
              <SidebarMenuItem
                label="Home"
                icon="az az-home"
                href="/"
                active
              />
            </SidebarMenuGroup>
            <SidebarMenuGroup label="Build">
              <SidebarMenuItem
                label="Applications"
                icon="az az-applications"
                href="/applications"
              />
              <SidebarMenuItem
                label="Functions"
                icon="az az-functions"
                href="/functions"
              />
            </SidebarMenuGroup>
            <SidebarMenuGroup label="Store">
              <SidebarMenuItem
                label="Object Storage"
                icon="az az-object-storage"
                href="/object-storage"
              />
            </SidebarMenuGroup>
          </SidebarMenu>

          <template #secondary="{ rail }">
            <div
              v-if="rail"
              class="flex justify-center"
            >
              <Tooltip
                :content="`Requests: ${share}% of the plan`"
                side="end"
              >
                <IconButton
                  icon="az az-gauge"
                  :aria-label="`Plan usage: requests at ${share}%`"
                  variant="ghost"
                  size="medium"
                  href="/billing"
                />
              </Tooltip>
            </div>
            <Card v-else>
              <div class="flex flex-col gap-(--spacing-sm)">
                <div class="flex items-baseline justify-between gap-(--spacing-xs)">
                  <span class="text-label-sm text-(--text-default)">Requests</span>
                  <span class="text-body-xs text-(--text-muted)"
                    >{{ requests.used }}M of {{ requests.included }}M</span
                  >
                </div>
                <Progress
                  :value="share"
                  severity="warning"
                  size="small"
                  aria-label="Requests used this month"
                />
                <Button
                  label="Upgrade plan"
                  variant="outline"
                  size="small"
                  href="/billing"
                />
              </div>
            </Card>
          </template>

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
          The usage card stays above the footer while the navigation scrolls. Collapse the sidebar
          and it becomes one button in the rail.
        </p>
      </main>
    </AppLayout>
  </div>
</template>
