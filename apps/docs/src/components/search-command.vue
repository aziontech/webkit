<script setup lang="ts">
  import CommandInput from '@aziontech/ui/command-input'
  import CommandList from '@aziontech/ui/command-list'
  import Command from '@aziontech/ui/command-root'
  import { computed, shallowRef, watch } from 'vue'
  import { useRouter } from 'vue-router'

  import {
    AREA_PAGES,
    type AreaId,
    isWebsiteCategory,
    type MenuArea,
    RELEASES_PATH
  } from '../lib/areas'
  import { FOUNDATIONS } from '../lib/foundations'
  import { messages } from '../lib/i18n'
  import { nav, searchableCards, searchableDemos, siteCards } from '../lib/nav'
  import { PATTERN_HOMES, PATTERN_REFERENCES, PRODUCT_PATTERNS } from '../lib/patterns'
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
    AREA_PAGES.filter((item) => item.area === area && !item.team).map((item) =>
      page(item.path, item.title, item.summary)
    )

  const ALIASES: Record<string, string[]> = {
    '/brand': ['brand'],
    [RELEASES_PATH]: ['changelog', 'release notes', 'version', 'what is new'],
    '/brand/logo': ['brand', 'lockup', 'tagline'],
    '/brand/color': ['palette', 'pantone', 'cmyk'],
    '/brand/voice-and-tone': ['voice', 'tone', 'writing']
  }

  const writtenPages = (area: MenuArea) =>
    searchableCards(t, area).map((card) => page(card.to, card.title, card.text, ALIASES[card.to]))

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
    const m = t
    return [
      {
        heading: m.areaBrand,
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
          ...writtenPages('product-ui'),
          ...searchableDemos(t, nav).map((demo) => page(demo.to, demo.title, demo.text)),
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
        items: [...writtenPages('marketing'), ...components(true)]
      },
      {
        heading: m.forAi,
        items: [
          page('/ai', m.forAi, m.aiPageSummary, ['mcp', 'agent', 'llms', 'contribute']),
          ...areaPages('ai')
        ]
      },
      {
        heading: m.siteName,
        items: siteCards(t).map((card) => page(card.to, card.title, card.text, ALIASES[card.to]))
      }
    ]
  })

  const items = computed(() =>
    groups.value.flatMap((group) =>
      group.items.map((item) => ({
        value: item.to,
        label: item.title,
        group: group.heading,
        description: item.hint,
        keywords: item.keywords
      }))
    )
  )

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
    :items="items"
    :no-match="t.noResults"
    @select="onSelect"
  >
    <CommandInput :placeholder="t.searchPlaceholder" />
    <CommandList class="max-sm:max-h-[calc(100dvh-8rem)]" />
  </Command>
</template>
