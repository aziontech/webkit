<script setup lang="ts">
  import NavigationMenu from '@aziontech/ui/navigation-menu'

  defineProps<{
    label: string
    sections: { to: string; label: string; lang?: string; locked?: string }[]
    active: string
  }>()
</script>

<template>
  <NavigationMenu
    :aria-label="label"
    class="ms-(--spacing-sm) hidden whitespace-nowrap xl:flex"
  >
    <NavigationMenu.List>
      <NavigationMenu.Item
        v-for="section in sections"
        :key="section.to"
      >
        <NavigationMenu.Link
          :href="section.to"
          :active="active === section.to"
          :lang="section.lang"
          :aria-label="section.locked ? `${section.label}, ${section.locked}` : undefined"
          >{{ section.label
          }}<i
            v-if="section.locked"
            class="az az-lock ms-(--spacing-2xs) text-(--text-muted)"
            aria-hidden="true"
        /></NavigationMenu.Link>
      </NavigationMenu.Item>
    </NavigationMenu.List>
  </NavigationMenu>
</template>
