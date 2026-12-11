<script setup>
  import SidebarMenuGroup from '@aziontech/ui/sidebar-menu-group'
  import SidebarMenuItem from '@aziontech/ui/sidebar-menu-item'
  import SidebarMenuRoot from '@aziontech/ui/sidebar-menu-root'
  import SidebarMenuSub from '@aziontech/ui/sidebar-menu-sub'
  import SidebarMenuSubContent from '@aziontech/ui/sidebar-menu-sub-content'
  import SidebarMenuSubTrigger from '@aziontech/ui/sidebar-menu-sub-trigger'
</script>

<template>
  <div class="w-[264px] overflow-hidden p-(--spacing-2xs)">
    <SidebarMenuRoot aria-label="Docs">
      <SidebarMenuGroup label="Build">
        <SidebarMenuItem
          label="Overview"
          href="/build"
        />
        <SidebarMenuSub default-open>
          <SidebarMenuSubTrigger
            label="Applications"
            type="inline"
          />
          <SidebarMenuSubContent>
            <SidebarMenuItem
              label="Rules Engine"
              href="/build/rules-engine"
            />
            <SidebarMenuItem
              label="Cache Settings"
              href="/build/cache-settings"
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
              href="/build/runtime-apis"
            />
          </SidebarMenuSubContent>
        </SidebarMenuSub>
      </SidebarMenuGroup>
    </SidebarMenuRoot>
  </div>
</template>
