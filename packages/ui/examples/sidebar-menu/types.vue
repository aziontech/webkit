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
  <div class="flex flex-wrap items-start gap-(--spacing-md)">
    <div class="w-[264px] overflow-hidden p-(--spacing-2xs)">
      <SidebarMenuRoot aria-label="Expands in place">
        <SidebarMenuGroup label="Expands in place">
          <SidebarMenuSub default-open>
            <SidebarMenuSubTrigger
              label="Applications"
              type="inline"
            />
            <SidebarMenuSubContent>
              <SidebarMenuItem
                label="Rules Engine"
                href="/docs/applications/rules-engine"
              />
              <SidebarMenuItem
                label="Cache Settings"
                href="/docs/applications/cache-settings"
              />
            </SidebarMenuSubContent>
          </SidebarMenuSub>
          <SidebarMenuSub>
            <SidebarMenuSubTrigger
              label="Functions"
              type="inline"
            />
            <SidebarMenuSubContent>
              <SidebarMenuItem
                label="Runtime APIs"
                href="/docs/functions/runtime-apis"
              />
              <SidebarMenuItem
                label="Triggers"
                href="/docs/functions/triggers"
              />
            </SidebarMenuSubContent>
          </SidebarMenuSub>
        </SidebarMenuGroup>
      </SidebarMenuRoot>
    </div>
    <div class="w-[264px] overflow-hidden p-(--spacing-2xs)">
      <SidebarMenuRoot aria-label="Replaces the menu">
        <SidebarMenuBack />
        <SidebarMenuGroup label="Replaces the menu">
          <SidebarMenuItem
            label="Applications"
            icon="az az-applications"
            href="/applications"
          />
          <SidebarMenuSub>
            <SidebarMenuSubTrigger
              label="Settings"
              type="drill"
              icon="az az-settings"
            />
            <SidebarMenuSubContent>
              <SidebarMenuGroup>
                <SidebarMenuItem
                  label="General"
                  href="/settings"
                />
                <SidebarMenuItem
                  label="Users management"
                  href="/settings/users"
                />
                <SidebarMenuItem
                  label="Billing and plan"
                  href="/settings/billing"
                />
              </SidebarMenuGroup>
            </SidebarMenuSubContent>
          </SidebarMenuSub>
        </SidebarMenuGroup>
      </SidebarMenuRoot>
    </div>
  </div>
</template>
