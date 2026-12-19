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
  <div class="flex min-h-96 w-full flex-col bg-(--bg-canvas)">
    <AppHeader variant="site">
      <AppHeader.Center>
        <NavigationMenu
          :delay="50"
          :close-delay="300"
          aria-label="Acme"
          class="w-full min-w-0"
        >
          <div class="@container/navigation flex w-full min-w-0 items-center">
            <NavigationMenu.List>
              <NavigationMenu.Item value="solutions">
                <NavigationMenu.Trigger> Solutions </NavigationMenu.Trigger>
                <NavigationMenu.Content class="w-full">
                  <div class="grid grid-cols-1 gap-y-(--spacing-md) sm:grid-cols-2">
                    <NavigationMenu.List label="By use case">
                      <NavigationMenu.Item
                        layout="entry"
                        href="https://example.com/solutions/application-development/"
                        description="Ship applications faster"
                        close-on-click
                      >
                        <template #icon>
                          <i class="az az-application-development" />
                        </template>
                        Application development
                      </NavigationMenu.Item>
                      <NavigationMenu.Item
                        layout="entry"
                        href="https://example.com/solutions/performance/"
                        description="Speed up pages and content delivery"
                        close-on-click
                      >
                        <template #icon>
                          <i class="az az-performance-and-reliability" />
                        </template>
                        Performance and reliability
                      </NavigationMenu.Item>
                      <NavigationMenu.Item
                        layout="entry"
                        href="https://example.com/solutions/security/"
                        description="Protect applications and networks"
                        close-on-click
                      >
                        <template #icon>
                          <i class="az az-application-security" />
                        </template>
                        Application security
                      </NavigationMenu.Item>
                    </NavigationMenu.List>
                    <NavigationMenu.List label="By industry">
                      <NavigationMenu.Item
                        layout="entry"
                        href="https://example.com/solutions/retail/"
                        description="Keep stores fast through peak sales"
                        close-on-click
                      >
                        <template #icon>
                          <i class="az az-retail" />
                        </template>
                        Retail and e-commerce
                      </NavigationMenu.Item>
                      <NavigationMenu.Item
                        layout="entry"
                        href="https://example.com/solutions/financial-services/"
                        description="Protect transactions and customer data"
                        close-on-click
                      >
                        <template #icon>
                          <i class="az az-financial-services" />
                        </template>
                        Financial services
                      </NavigationMenu.Item>
                      <NavigationMenu.Item
                        layout="entry"
                        href="https://example.com/solutions/media/"
                        description="Stream live and on-demand video"
                        close-on-click
                      >
                        <template #icon>
                          <i class="az az-media-and-streaming" />
                        </template>
                        Media and entertainment
                      </NavigationMenu.Item>
                    </NavigationMenu.List>
                  </div>
                </NavigationMenu.Content>
              </NavigationMenu.Item>

              <NavigationMenu.Item value="products">
                <NavigationMenu.Trigger> Products </NavigationMenu.Trigger>
                <NavigationMenu.Content class="w-full">
                  <div class="grid grid-cols-1 gap-y-(--spacing-md) sm:grid-cols-2">
                    <NavigationMenu.List label="Build">
                      <NavigationMenu.Item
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
                    <NavigationMenu.List label="Store">
                      <NavigationMenu.Item
                        layout="entry"
                        href="https://example.com/products/sql-database/"
                        description="Keep relational data close to users"
                        close-on-click
                      >
                        <template #icon>
                          <i class="az az-sql-database" />
                        </template>
                        SQL Database
                      </NavigationMenu.Item>
                      <NavigationMenu.Item
                        layout="entry"
                        href="https://example.com/products/object-storage/"
                        description="Store and deliver files globally"
                        close-on-click
                      >
                        <template #icon>
                          <i class="az az-object-storage" />
                        </template>
                        Object Storage
                      </NavigationMenu.Item>
                    </NavigationMenu.List>
                    <div class="sm:hidden">
                      <NavigationMenu.List label="Company">
                        <NavigationMenu.Item
                          layout="entry"
                          href="https://example.com/pricing/"
                          description="Compare plans and usage costs"
                          close-on-click
                        >
                          <template #icon>
                            <i class="az az-credit-card" />
                          </template>
                          Pricing
                        </NavigationMenu.Item>
                        <NavigationMenu.Item
                          layout="entry"
                          href="https://example.com/contact/"
                          description="Talk to the sales team"
                          close-on-click
                        >
                          <template #icon>
                            <i class="az az-contact" />
                          </template>
                          Contact
                        </NavigationMenu.Item>
                      </NavigationMenu.List>
                    </div>
                  </div>
                </NavigationMenu.Content>
              </NavigationMenu.Item>
            </NavigationMenu.List>

            <div class="ms-(--spacing-xs) hidden items-center sm:flex">
              <NavigationMenu.Trigger href="https://example.com/pricing/">
                Pricing
              </NavigationMenu.Trigger>
            </div>

            <div class="ms-auto hidden items-center @lg/navigation:flex">
              <NavigationMenu.Trigger href="https://example.com/contact/">
                Contact
              </NavigationMenu.Trigger>
            </div>
          </div>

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
