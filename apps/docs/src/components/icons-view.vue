<script setup lang="ts">
  import '@aziontech/icons/azionicons-color'

  import ColorSwatchPicker from '@aziontech/ui/color-swatch-picker'
  import EmptyState from '@aziontech/ui/empty-state'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item-root'
  import Select from '@aziontech/ui/select'
  import Slider from '@aziontech/ui/slider'
  import { toast } from '@aziontech/ui/toast'
  import assets from 'virtual:docs-assets'
  import iconSvgs from 'virtual:docs-icon-svgs'
  import { computed, ref } from 'vue'

  import { format, messages } from '../lib/i18n'
  import {
    hexColor,
    type IconAction,
    PNG_SIZE,
    pngFile,
    saveFile,
    standaloneSvg
  } from '../lib/icon-files'
  import { copyValue } from '../lib/tokens'
  import type { IconAsset } from '../lib/types'
  import CategoryJump from './category-jump.vue'
  import DeferredRender from './deferred-render.vue'

  const t = messages
  const query = ref('')
  const size = ref(24)
  const action = ref<IconAction>('class')
  const ink = ref<keyof typeof t.iconsInks>('text')

  const ACTIONS = (Object.keys(t.iconsActions) as IconAction[]).map((value) => ({
    value,
    label: t.iconsActions[value]
  }))

  const INKS = {
    text: 'var(--text-default)',
    muted: 'var(--text-muted)',
    brand: 'var(--primary)',
    info: 'var(--info-mark)',
    success: 'var(--success-mark)',
    warning: 'var(--warning-mark)',
    danger: 'var(--danger-mark)'
  }
  const inkOptions = (Object.keys(INKS) as (keyof typeof INKS)[]).map((value) => ({
    value,
    label: t.iconsInks[value],
    color: INKS[value]
  }))

  const actionIcon = computed(() =>
    action.value.startsWith('download') ? 'az az-download' : 'az az-copy'
  )

  function prepare(icon: IconAsset) {
    if (action.value !== 'class') iconSvgs[icon.category]?.().catch(() => {})
  }

  async function runAction(icon: IconAsset, event: MouseEvent) {
    if (action.value === 'class') return copyValue(icon.class)
    const glyph = (event.currentTarget as HTMLElement).querySelector('[data-docs-icon-glyph]')
    const shown = glyph ? getComputedStyle(glyph).color : ''
    try {
      const source = (await iconSvgs[icon.category]?.())?.[icon.class]
      if (!source) throw new Error(icon.class)
      if (action.value === 'download-png') {
        const svg = standaloneSvg(source, { size: PNG_SIZE, color: hexColor(shown) })
        saveFile(`${icon.name}.png`, await pngFile(svg, PNG_SIZE))
        return
      }
      const color = ink.value === 'text' ? '' : hexColor(shown)
      const svg = standaloneSvg(source, { size: size.value, color })
      if (action.value === 'download-svg')
        saveFile(`${icon.name}.svg`, new Blob([svg], { type: 'image/svg+xml' }))
      else await copyValue(svg, icon.name)
    } catch {
      toast.error(t.iconsFileFailed, { description: icon.name })
    }
  }

  const matches = (icon: IconAsset, q: string) =>
    !q || icon.name.includes(q) || icon.keywords.toLowerCase().includes(q)

  const filtered = computed(() => {
    const q = query.value.trim().toLowerCase()
    return assets.icons.filter((icon) => matches(icon, q))
  })

  const GROUPS = ['azion', 'interface', 'external'] as const

  const groups = computed(() =>
    GROUPS.map((id) => {
      const all = assets.icons.filter((icon) => icon.group === id)
      const shown = filtered.value.filter((icon) => icon.group === id)
      const categories = [...new Set(all.map((icon) => icon.category))]
        .map((category) => ({
          id: category,
          title: t.iconCategories[category] ?? category,
          icons: shown.filter((icon) => icon.category === category)
        }))
        .filter((category) => category.icons.length)
      return {
        id,
        title: {
          azion: t.iconsAzion,
          interface: t.iconsInterface,
          external: t.iconsExternal
        }[id],
        lead: {
          azion: t.iconsAzionLead,
          interface: t.iconsInterfaceLead,
          external: t.iconsExternalLead
        }[id],
        total: all.length,
        count: shown.length,
        categories
      }
    })
  )

  const categoryId = (group: string, category: string) =>
    `${group}-${category}`.toLowerCase().replace(/[^a-z0-9]+/g, '-')

  const jumps = computed(() =>
    groups.value.flatMap((group) =>
      group.categories.map((category) => ({
        id: categoryId(group.id, category.id),
        label: category.title,
        count: category.icons.length
      }))
    )
  )

  const shortName = (icon: IconAsset) => icon.name.replace(/^az-/, '')

  const GRID_CLASS =
    '-me-px -mb-px grid grid-cols-[repeat(auto-fill,minmax(6rem,1fr))] sm:grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))]'
</script>

<template>
  <div class="flex flex-col gap-(--spacing-xl)">
    <div class="flex flex-wrap items-center gap-(--spacing-md)">
      <div class="w-full max-w-md">
        <Input
          v-model="query"
          :placeholder="t.iconsSearch"
          :aria-label="t.iconsSearch"
          size="medium"
        >
          <template #leading>
            <i
              class="az az-search text-(--text-muted)"
              aria-hidden="true"
            />
          </template>
        </Input>
      </div>
      <div class="flex w-full max-w-xs items-center gap-(--spacing-sm)">
        <span class="shrink-0 text-label-sm text-(--text-muted)">{{ t.iconsSize }}</span>
        <Slider
          v-model="size"
          :min="12"
          :max="96"
          :step="4"
          unit="px"
          :aria-label="t.iconsSize"
          class="flex-1"
        />
        <code class="w-12 shrink-0 text-end text-label-code-sm text-(--text-muted)"
          >{{ size }}px</code
        >
      </div>
      <ColorSwatchPicker
        v-model="ink"
        :options="inkOptions"
        :aria-label="t.iconsInk"
      />
      <div class="w-full max-w-56">
        <Select
          v-model="action"
          :options="ACTIONS"
          :aria-label="t.iconsAction"
        >
          <Select.Trigger />
          <Select.Content />
        </Select>
      </div>
      <p
        class="text-body-sm text-(--text-muted)"
        aria-live="polite"
      >
        <bdi>{{ filtered.length }} / {{ assets.icons.length }}</bdi>
      </p>
    </div>
    <CategoryJump :groups="jumps" />

    <template
      v-for="group in groups"
      :key="group.id"
    >
      <section
        v-if="group.count"
        class="flex flex-col gap-(--spacing-md)"
        :aria-labelledby="`icons-${group.id}`"
      >
        <div class="flex flex-col gap-(--spacing-2xs)">
          <h2
            :id="`icons-${group.id}`"
            class="flex items-baseline gap-(--spacing-xs) text-heading-sm"
          >
            {{ group.title }}
            <span class="text-body-sm text-(--text-muted)"
              ><bdi>{{ group.count }} / {{ group.total }}</bdi></span
            >
          </h2>
          <p class="text-body-sm text-(--text-muted)">{{ group.lead }}</p>
        </div>
        <div
          v-for="(category, index) in group.categories"
          :id="`category-${categoryId(group.id, category.id)}`"
          :key="category.id"
          class="flex scroll-mt-20 flex-col gap-(--spacing-xs) md:scroll-mt-40"
        >
          <h3 class="text-label-md text-(--text-muted)">{{ category.title }}</h3>
          <div class="overflow-hidden rounded-(--shape-card) border border-(--border-default)">
            <DeferredRender :eager="group.id === groups[0]?.id && index === 0">
              <template #placeholder>
                <ul
                  :class="GRID_CLASS"
                  class="[&>li]:min-h-20 sm:[&>li]:min-h-24 [&>li]:border-e [&>li]:border-b [&>li]:border-(--border-default)"
                >
                  <li
                    v-for="icon in category.icons"
                    :key="icon.class"
                  />
                </ul>
              </template>
              <ul :class="GRID_CLASS">
                <li
                  v-for="icon in category.icons"
                  :key="icon.class"
                  class="flex border-e border-b border-(--border-default)"
                >
                  <Item
                    clickable
                    size="small"
                    :title="`${icon.label} · ${format('{label}: {value}', { label: t.iconsActions[action], value: icon.class })}`"
                    class="min-h-20 flex-col sm:min-h-24 justify-center gap-(--spacing-xs) rounded-none bg-(--bg-canvas) focus-visible:z-1 focus-visible:ring-inset focus-visible:ring-offset-0"
                    @pointerenter="prepare(icon)"
                    @focus="prepare(icon)"
                    @click="runAction(icon, $event)"
                  >
                    <i
                      data-docs-icon-glyph
                      :class="icon.class"
                      :style="{ fontSize: `${size}px`, color: INKS[ink] }"
                      aria-hidden="true"
                    />
                    <span
                      data-docs-icon-name
                      class="w-full text-center wrap-normal [hyphens:none] text-label-code-sm text-(--text-muted)"
                      >{{ shortName(icon)
                      }}<template v-if="icon.set === 'color'"> · {{ t.iconsColor }}</template></span
                    >
                    <span class="sr-only">{{ icon.class }}, {{ icon.label }}</span>
                    <i
                      :class="actionIcon"
                      class="absolute end-(--spacing-xs) top-(--spacing-xs) text-(--text-muted) opacity-0 transition-opacity duration-fast-02 group-hover/item:opacity-100 group-focus-visible/item:opacity-100 motion-reduce:transition-none"
                      aria-hidden="true"
                    />
                  </Item>
                </li>
              </ul>
            </DeferredRender>
          </div>
        </div>
      </section>
    </template>

    <EmptyState
      v-if="!filtered.length"
      :title="t.iconsEmpty"
      :description="t.iconsEmptyLead"
      icon="az az-search"
      bordered
    />
  </div>
</template>
