<script setup lang="ts">
  import Command from '@aziontech/ui/command'
  import { nextTick } from 'vue'
  import { useRouter } from 'vue-router'

  import ShellDocs from '../../blocks/shell-docs.vue'
  import {
    docsFooterColumns,
    docsNavigation,
    docsOutlineGroups,
    docsSearchSections,
    docsSections,
    docsSocials
  } from '../../lib/docs'
  import { useInAppLinks } from '../../lib/in-app-links'
  import { LOCALES, settings } from '../../lib/settings'

  const router = useRouter()
  useInAppLinks()

  const SECTION = 'section:'

  const scrollToAnchor = (anchor: string) =>
    globalThis.requestAnimationFrame(() =>
      globalThis.requestAnimationFrame(() => document.getElementById(anchor)?.scrollIntoView())
    )

  const onSearchSelect = async (_event: MouseEvent | KeyboardEvent, value: string | number) => {
    const key = String(value)
    if (!key.startsWith(SECTION)) return
    const target = key.slice(SECTION.length)
    await router.push(target)
    await nextTick()
    scrollToAnchor(target.split('#')[1] ?? '')
  }
</script>

<template>
  <ShellDocs
    v-model:theme="settings.theme"
    v-model:language="settings.locale"
    :sections="docsSections"
    :navigation="docsNavigation"
    :outline-groups="docsOutlineGroups"
    :footer-columns="docsFooterColumns"
    :socials="docsSocials"
    :languages="LOCALES"
    @search-select="onSearchSelect"
  >
    <RouterView />

    <template #search>
      <Command.Group label="Sections">
        <Command.Item
          v-for="section in docsSearchSections"
          :key="section.href"
          :value="`${SECTION}${section.href}`"
          :keywords="[section.page]"
        >
          <template #leading>
            <i
              class="az az-hash"
              aria-hidden="true"
            />
          </template>
          {{ section.label }}
          <template #trailing>
            <span class="text-label-sm text-(--text-muted)">{{ section.page }}</span>
          </template>
        </Command.Item>
      </Command.Group>
    </template>
  </ShellDocs>
</template>
