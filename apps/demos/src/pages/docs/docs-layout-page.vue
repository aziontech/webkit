<script setup lang="ts">
  import Command from '@aziontech/ui/command'
  import type { DocPageHeaderAction } from '@aziontech/ui/doc-page-header'
  import { toast } from '@aziontech/ui/toast'
  import { copyText } from '@aziontech/ui/utils/clipboard'
  import { useRouter } from 'vue-router'

  import {
    sampleFooterColumns,
    sampleNavigation,
    sampleOutlineGroups,
    sampleSections,
    sampleSocials,
    sampleStatus
  } from '../../blocks/shell-docs.sample'
  import ShellDocs from '../../blocks/shell-docs.vue'
  import { docsSearchSections } from '../../lib/docs'
  import { articleMarkdown, openMarkdown } from '../../lib/docs-markdown'
  import { useInAppLinks } from '../../lib/in-app-links'
  import { LOCALES, settings } from '../../lib/settings'

  const router = useRouter()
  useInAppLinks()

  const SECTION = 'section:'

  const onSearchSelect = (_event: MouseEvent | KeyboardEvent, value: string | number) => {
    const key = String(value)
    if (key.startsWith(SECTION)) void router.push(key.slice(SECTION.length))
  }

  const onArticleAction = async (event: MouseEvent, { value }: DocPageHeaderAction) => {
    const article = event.currentTarget instanceof Element && event.currentTarget.closest('article')
    if (!article) return
    const markdown = articleMarkdown(article)
    if (value === 'markdown') openMarkdown(markdown)
    if (value !== 'copy') return
    if (await copyText(markdown)) toast.success('Page copied as Markdown.', { closable: true })
    else toast.error('The page was not copied. Allow clipboard access and try again.')
  }
</script>

<template>
  <div
    class="pb-(--demo-bar-height) [&_[data-testid=doc-layout\_\_navigation]]:max-h-[calc(var(--demo-viewport-height)-var(--layout-header-height))]"
  >
    <ShellDocs
      v-model:language="settings.locale"
      :languages="LOCALES"
      :sections="sampleSections"
      :navigation="sampleNavigation"
      :outline-groups="sampleOutlineGroups"
      :footer-columns="sampleFooterColumns"
      :socials="sampleSocials"
      :status="sampleStatus"
      @search-select="onSearchSelect"
    >
      <RouterView @action-click="onArticleAction" />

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
  </div>
</template>
