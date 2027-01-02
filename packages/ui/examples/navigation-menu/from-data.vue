<script setup>
  import AppHeader from '@aziontech/ui/app-header'
  import Command from '@aziontech/ui/command'
  import NavigationMenu from '@aziontech/ui/navigation-menu'
  import SearchTrigger from '@aziontech/ui/search-trigger'
  import { ref } from 'vue'

  const open = ref(false)
  const pages = ['Solutions', 'Products', 'Pricing', 'Documentation']

  const menus = [
    {
      value: 'platform',
      label: 'Platform',
      entries: [
        {
          label: 'Applications',
          description: 'Deliver and configure web applications',
          href: 'https://example.com/platform/applications/',
          icon: 'az az-applications'
        },
        {
          label: 'Functions',
          description: 'Run code close to your users',
          href: 'https://example.com/platform/functions/',
          icon: 'az az-functions'
        },
        {
          label: 'Firewall',
          description: 'Filter requests before they reach your code',
          href: 'https://example.com/platform/firewall/',
          icon: 'az az-firewall'
        }
      ]
    },
    {
      value: 'resources',
      label: 'Resources',
      entries: [
        {
          label: 'Documentation',
          description: 'Guides, references and tutorials',
          href: 'https://example.com/docs/',
          icon: 'az az-book'
        },
        {
          label: 'Blog',
          description: 'Product news and engineering notes',
          href: 'https://example.com/blog/',
          icon: 'az az-scroll-text'
        }
      ]
    }
  ]

  const links = [
    {
      label: 'Pricing',
      description: 'Compare plans and usage costs',
      href: 'https://example.com/pricing/',
      icon: 'az az-credit-card'
    }
  ]
</script>

<template>
  <div class="flex min-h-72 w-full flex-col bg-(--bg-canvas)">
    <AppHeader variant="site">
      <AppHeader.Center>
        <NavigationMenu
          aria-label="Acme"
          class="w-full min-w-0"
        >
          <div class="flex w-full min-w-0 items-center">
            <NavigationMenu.List>
              <NavigationMenu.Item
                v-for="menu in menus"
                :key="menu.value"
                :value="menu.value"
              >
                <NavigationMenu.Trigger>{{ menu.label }}</NavigationMenu.Trigger>
                <NavigationMenu.Content class="w-full">
                  <NavigationMenu.List :label="menu.label">
                    <NavigationMenu.Item
                      v-for="entry in menu.entries"
                      :key="entry.label"
                      layout="entry"
                      :href="entry.href"
                      :description="entry.description"
                      close-on-click
                    >
                      <template #icon>
                        <i :class="entry.icon" />
                      </template>
                      {{ entry.label }}
                    </NavigationMenu.Item>
                  </NavigationMenu.List>
                  <div
                    v-if="menu.value === 'resources'"
                    class="sm:hidden"
                  >
                    <NavigationMenu.List label="More">
                      <NavigationMenu.Item
                        v-for="link in links"
                        :key="link.label"
                        layout="entry"
                        :href="link.href"
                        :description="link.description"
                        close-on-click
                      >
                        <template #icon>
                          <i :class="link.icon" />
                        </template>
                        {{ link.label }}
                      </NavigationMenu.Item>
                    </NavigationMenu.List>
                  </div>
                </NavigationMenu.Content>
              </NavigationMenu.Item>
            </NavigationMenu.List>

            <div class="ms-(--spacing-xs) hidden items-center gap-(--spacing-xs) sm:flex">
              <NavigationMenu.Trigger
                v-for="link in links"
                :key="link.label"
                :href="link.href"
              >
                {{ link.label }}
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
