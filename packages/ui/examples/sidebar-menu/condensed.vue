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
    <SidebarMenuRoot aria-label="Documentation navigation">
      <SidebarMenuGroup label="Get started">
        <SidebarMenuItem
          label="Overview"
          href="/docs"
        />
        <SidebarMenuItem
          label="Quick start"
          href="/docs/quick-start"
        />
      </SidebarMenuGroup>
      <SidebarMenuGroup label="Build">
        <SidebarMenuSub default-open>
          <SidebarMenuSubTrigger
            label="Applications"
            type="inline"
          />
          <SidebarMenuSubContent>
            <SidebarMenuItem
              label="Rules Engine"
              href="/docs/applications/rules-engine"
              active
            />
            <SidebarMenuItem
              label="Cache Settings"
              href="/docs/applications/cache-settings"
            />
            <SidebarMenuItem
              label="Origins"
              href="/docs/applications/origins"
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
        <SidebarMenuSub>
          <SidebarMenuSubTrigger
            label="Object Storage"
            type="inline"
          />
          <SidebarMenuSubContent>
            <SidebarMenuItem
              label="Buckets"
              href="/docs/object-storage/buckets"
            />
            <SidebarMenuItem
              label="Access keys"
              href="/docs/object-storage/access-keys"
            />
          </SidebarMenuSubContent>
        </SidebarMenuSub>
      </SidebarMenuGroup>
    </SidebarMenuRoot>
  </div>
</template>
