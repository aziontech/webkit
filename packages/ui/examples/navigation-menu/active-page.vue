<script setup>
  import NavigationMenu from '@aziontech/ui/navigation-menu'
</script>

<template>
  <div class="bg-(--bg-canvas) text-(--text-default)">
    <header class="border-b border-solid border-(--border-default)">
      <div
        class="mx-auto w-full max-w-(--layout-measure-site) px-(--spacing-md) py-(--spacing-md) sm:px-(--spacing-lg)"
      >
        <NavigationMenu
          active-key="pricing"
          :delay="50"
          :close-delay="300"
          orientation="horizontal"
          aria-label="Acme"
          class="w-full min-w-0"
        >
          <NavigationMenu.List>
            <NavigationMenu.Item value="products">
              <NavigationMenu.Trigger> Products </NavigationMenu.Trigger>
              <NavigationMenu.Content class="w-full">
                <div class="p-(--spacing-xs)">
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
                </div>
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
      </div>
    </header>
  </div>
</template>
