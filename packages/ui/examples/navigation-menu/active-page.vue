<script setup>
  import AppHeader from '@aziontech/ui/app-header'
  import Command from '@aziontech/ui/command'
  import NavigationMenu from '@aziontech/ui/navigation-menu'
  import SearchTrigger from '@aziontech/ui/search-trigger'
  import { ref } from 'vue'

  const open = ref(false)
  const pages = ['Solutions', 'Products', 'Pricing', 'Documentation']
</script>

<template>
  <div class="flex min-h-72 w-full flex-col bg-(--bg-canvas)">
    <AppHeader variant="site">
      <AppHeader.Center>
        <NavigationMenu
          active-key="pricing"
          :delay="50"
          :close-delay="300"
          aria-label="Acme"
          class="w-full min-w-0"
        >
          <NavigationMenu.List>
            <NavigationMenu.Item value="products">
              <NavigationMenu.Trigger> Products </NavigationMenu.Trigger>
              <NavigationMenu.Content class="w-full">
                <NavigationMenu.List label="Build">
                  <NavigationMenu.Item
                    value="functions"
                    layout="entry"
                    href="https://example.com/products/functions/"
                    description="Run serverless functions"
                    close-on-click
                  >
                    <template #icon>
                      <i class="az az-functions" />
                    </template>
                    Functions
                  </NavigationMenu.Item>
                  <NavigationMenu.Item
                    value="cache"
                    layout="entry"
                    href="https://example.com/products/cache/"
                    description="Speed up content delivery"
                    close-on-click
                  >
                    <template #icon>
                      <i class="az az-cache" />
                    </template>
                    Cache
                  </NavigationMenu.Item>
                </NavigationMenu.List>
              </NavigationMenu.Content>
            </NavigationMenu.Item>

            <NavigationMenu.Item value="pricing">
              <NavigationMenu.Link href="https://example.com/pricing/">Pricing</NavigationMenu.Link>
            </NavigationMenu.Item>

            <NavigationMenu.Item value="docs">
              <NavigationMenu.Link href="https://example.com/docs/">Docs</NavigationMenu.Link>
            </NavigationMenu.Item>
          </NavigationMenu.List>

          <NavigationMenu.Viewport
            side="bottom"
            align="start"
            :side-offset="12"
            arrow
          />
        </NavigationMenu>
      </AppHeader.Center>
      <AppHeader.End>
        <SearchTrigger
          collapsible
          @open="open = true"
        />
      </AppHeader.End>
    </AppHeader>
    <Command
      v-model:open="open"
      shortcut="meta+k"
      @select="open = false"
    >
      <Command.Input placeholder="Search pages" />
      <Command.List>
        <Command.Empty>No results.</Command.Empty>
        <Command.Group label="Pages">
          <Command.Item
            v-for="page in pages"
            :key="page"
            :value="page"
            >{{ page }}</Command.Item
          >
        </Command.Group>
      </Command.List>
    </Command>
  </div>
</template>
