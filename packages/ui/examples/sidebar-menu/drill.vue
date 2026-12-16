<script setup>
  import SidebarMenuBack from '@aziontech/ui/sidebar-menu-back'
  import SidebarMenuGroup from '@aziontech/ui/sidebar-menu-group'
  import SidebarMenuItem from '@aziontech/ui/sidebar-menu-item'
  import SidebarMenuRoot from '@aziontech/ui/sidebar-menu-root'
  import SidebarMenuSub from '@aziontech/ui/sidebar-menu-sub'
  import SidebarMenuSubContent from '@aziontech/ui/sidebar-menu-sub-content'
  import SidebarMenuSubTrigger from '@aziontech/ui/sidebar-menu-sub-trigger'
</script>

<template>
  <div class="w-[264px] overflow-hidden p-(--spacing-2xs)">
    <SidebarMenuRoot aria-label="Console navigation">
      <SidebarMenuBack />
      <SidebarMenuGroup>
        <SidebarMenuItem
          label="Overview"
          icon="az az-home"
          href="/"
          active
        />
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
      <SidebarMenuGroup label="More">
        <SidebarMenuItem
          label="Marketplace"
          icon="az az-marketplace"
          href="/marketplace"
        />
        <SidebarMenuSub>
          <SidebarMenuSubTrigger
            label="Settings"
            type="drill"
            icon="az az-settings"
          />
          <SidebarMenuSubContent>
            <SidebarMenuGroup label="Settings">
              <SidebarMenuItem
                label="General"
                href="/settings"
              />
              <SidebarMenuItem
                label="Build and deployment"
                href="/settings/build-deployment"
              />
              <SidebarMenuItem
                label="Environments"
                href="/settings/environments"
              />
              <SidebarMenuItem
                label="Users management"
                href="/settings/users"
              />
            </SidebarMenuGroup>
            <SidebarMenuGroup label="Access">
              <SidebarMenuItem
                label="Personal tokens"
                href="/settings/tokens"
              />
              <SidebarMenuItem
                label="Credentials"
                href="/settings/credentials"
              />
              <SidebarMenuItem
                label="Active sessions"
                href="/settings/sessions"
              />
            </SidebarMenuGroup>
          </SidebarMenuSubContent>
        </SidebarMenuSub>
      </SidebarMenuGroup>
    </SidebarMenuRoot>
  </div>
</template>
