<script setup lang="ts">
  import CommandEmpty from '@aziontech/ui/command-empty'
  import CommandGroup from '@aziontech/ui/command-group'
  import CommandInput from '@aziontech/ui/command-input'
  import CommandItem from '@aziontech/ui/command-item'
  import CommandList from '@aziontech/ui/command-list'
  import Command from '@aziontech/ui/command-root'
  import { computed, shallowRef, watch } from 'vue'
  import { useRouter } from 'vue-router'

  import {
    AREA_PAGES,
    type AreaId,
    englishOnlyLang,
    isWebsiteCategory,
    WEBSITE_INDEX_LABEL,
    WEBSITE_INDEXES,
    websiteIndexPath
  } from '../lib/areas'
  import { FOUNDATIONS } from '../lib/foundations'
  import { messages } from '../lib/i18n'
  import { searchableCards } from '../lib/nav'
  import { PATTERN_HOMES, PATTERN_REFERENCES, PRODUCT_PATTERNS } from '../lib/patterns'
  import { searchKeywords } from '../lib/search'
  import { settings } from '../lib/settings'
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
    AREA_PAGES.filter((item) => item.area === area && !item.team).map((item) =>
      page(item.path, item.title, item.summary)
    )

  const ALIASES: Record<string, string[]> = {
    '/brand': ['brand'],
    '/brand/logo': ['brand', 'lockup', 'tagline'],
    '/brand/color': ['palette', 'pantone', 'cmyk'],
    '/brand/voice-and-tone': ['voice', 'tone', 'writing']
  }

  const writtenPages = (area: 'brand') =>
    searchableCards(t.value, area).map((card) =>
      page(card.to, card.title, card.text, ALIASES[card.to])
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
        lang: englishOnlyLang('brand', settings.locale),
        items: writtenPages('brand')
      },
      {
        heading: m.foundations,
        items: [
          ...FOUNDATIONS.map((item) => page(`/foundations/${item.slug}`, item.title, item.summary)),
          page('/foundations/icons', m.icons, m.iconsLead),
          ...areaPages('foundations')
        ]
      },
      {
        heading: m.areaProductUi,
        items: [
          ...areaPages('product-ui'),
          ...PRODUCT_PATTERNS.filter((item) => !(item.slug in PATTERN_HOMES)).map((item) =>
            page(`/patterns/${item.slug}`, item.title, item.summary)
          ),
          ...PATTERN_REFERENCES.map((item) => page(item.path, item.title, item.summary)),
          ...components(false),
          ...(index.value?.blocks ?? []).map((block) =>
            page(`/blocks/${block.id}`, block.title, block.summary)
          )
        ]
      },
      {
        heading: m.areaMarketing,
        items: [
          page('/marketing', m.areaMarketing, m.marketingIntro),
          ...areaPages('marketing'),
          ...WEBSITE_INDEXES.map((view) =>
            page(websiteIndexPath(view), m[WEBSITE_INDEX_LABEL[view]], '')
          ),
          ...components(true)
        ]
      },
      {
        heading: m.forAi,
        items: [
          page('/ai', m.forAi, m.aiPageSummary, ['mcp', 'agent', 'llms', 'contribute']),
          ...areaPages('ai')
        ]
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
        :lang="'lang' in group ? group.lang : undefined"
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
