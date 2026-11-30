<script setup lang="ts">
  import Command from '@aziontech/ui/command'
  import CommandEmpty from '@aziontech/ui/command-empty'
  import CommandGroup from '@aziontech/ui/command-group'
  import CommandInput from '@aziontech/ui/command-input'
  import CommandItem from '@aziontech/ui/command-item'
  import CommandList from '@aziontech/ui/command-list'
  import { computed, shallowRef, watch } from 'vue'
  import { useRouter } from 'vue-router'

  import {
    AREA_PAGES,
    type AreaId,
    isWebsiteCategory,
    WEBSITE_INDEX_LABEL,
    WEBSITE_INDEXES
  } from '../lib/areas'
  import { FOUNDATIONS } from '../lib/foundations'
  import { messages } from '../lib/i18n'
  import { PATTERN_HOMES, PRODUCT_PATTERNS } from '../lib/patterns'
  import { searchKeywords } from '../lib/search'
  import type { DocsIndex } from '../lib/types'

  const open = defineModel<boolean>('open', { default: false })
  const router = useRouter()
  const t = messages
  const index = shallowRef<DocsIndex>()

  const page = (to: string, title: string, hint: string, aliases: string[] = []) => ({
    to,
    title,
    hint,
    keywords: searchKeywords(title, hint, aliases)
  })

  const areaPages = (area: AreaId) =>
    AREA_PAGES.filter((item) => item.area === area).map((item) =>
      page(item.path, item.title, item.summary)
    )

  const components = (website: boolean) =>
    (index.value?.components ?? [])
      .filter((item) => isWebsiteCategory(item.category) === website)
      .map((item) => ({
        to: `/components/${item.name}`,
        title: item.title,
        hint: item.purpose,
        keywords: searchKeywords(item.title, '', item.aliases)
      }))

  const groups = computed(() => {
    const m = t.value
    return [
      {
        heading: m.areaBrand,
        items: [
          page('/brand/logo', m.logo, m.brandLead, ['brand', 'lockup']),
          page('/brand/illustration', m.illustration, m.illustrationsLead)
        ]
      },
      {
        heading: m.areaContent,
        items: [...areaPages('content'), page('/content/names', m.productNames, m.productNamesLead)]
      },
      {
        heading: m.foundations,
        items: [
          ...FOUNDATIONS.map((item) => page(`/foundations/${item.slug}`, item.title, item.summary)),
          page('/foundations/icons', m.icons, m.iconsLead)
        ]
      },
      {
        heading: m.areaProductUi,
        items: [
          ...areaPages('product-ui'),
          ...PRODUCT_PATTERNS.filter((item) => !(item.slug in PATTERN_HOMES)).map((item) =>
            page(`/patterns/${item.slug}`, item.title, item.summary)
          ),
          ...components(false),
          ...(index.value?.blocks ?? []).map((block) =>
            page(`/blocks/${block.id}`, block.title, block.summary)
          )
        ]
      },
      {
        heading: m.areaWebsite,
        items: [
          ...areaPages('website'),
          ...WEBSITE_INDEXES.map((view) =>
            page(`/website/${view}`, m[WEBSITE_INDEX_LABEL[view]], '')
          ),
          ...components(true)
        ]
      },
      {
        heading: m.forAi,
        items: [page('/ai', m.forAi, m.aiPageSummary, ['mcp', 'agent', 'llms', 'contribute'])]
      }
    ]
  })

  watch(open, async (value) => {
    if (value && !index.value) index.value = (await import('virtual:docs-index')).default
  })

  function onSelect(_event: unknown, value: string | number) {
    open.value = false
    router.push(String(value))
  }
</script>

<template>
  <Command
    v-model:open="open"
    shortcut="meta+k"
    @select="onSelect"
  >
    <CommandInput :placeholder="t.searchPlaceholder" />
    <CommandList class="max-sm:max-h-[calc(100dvh-8rem)]">
      <CommandEmpty>{{ t.noResults }}</CommandEmpty>
      <CommandGroup
        v-for="group in groups"
        :key="group.heading"
        :label="group.heading"
      >
        <CommandItem
          v-for="item in group.items"
          :key="item.to"
          :value="item.to"
          :keywords="item.keywords"
        >
          {{ item.title }}
          <template #trailing>
            <span
              class="hidden max-w-56 truncate text-body-xs text-(--text-muted) sm:block md:max-w-80"
              >{{ item.hint }}</span
            >
          </template>
        </CommandItem>
      </CommandGroup>
    </CommandList>
  </Command>
</template>
