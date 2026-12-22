<script setup lang="ts">
  import { RECOGNITIONS } from '@aziontech/ui/assets/recognition-registry'
  import Link from '@aziontech/ui/link'
  import Marquee from '@aziontech/ui/marquee'
  import assets from 'virtual:docs-assets'
  import FILES from 'virtual:docs-logo-files'

  import DeferredRender from '../../components/deferred-render.vue'
  import CopyText from '../../components/docs-copy-text.vue'
  import { messages } from '../../lib/i18n'

  type Group = 'clients' | 'investors' | 'partners'
  type Mode = 'color' | 'mono' | 'reversed'
  type Variant = { type: 'extended' | 'symbol'; mode: Mode; file: string; url: string }
  type Tile = {
    name: string
    label: string
    light: string
    dark: string
    note: string
    downloads: { key: string; label: string; href: string; file: string }[]
  }

  const MODES: Mode[] = ['color', 'mono', 'reversed']
  const LABELS: Record<string, string> = { qualcomm: 'Qualcomm Ventures' }
  const FRAMEWORKS = new Set([
    'angular',
    'astro',
    'docusaurus',
    'eleventy',
    'gatsby',
    'hexo',
    'hono',
    'hugo',
    'jekyll',
    'nextjs',
    'nuxt',
    'preact',
    'qwik',
    'react',
    'remix',
    'vite',
    'vitepress',
    'vue'
  ])
  const KIND_LABEL = { analyst: 'Analyst firm', review: 'Review site' } as const
  const TEXT_ONLY = 'Shown as text until its file ships.'

  const titleCase = (name: string) =>
    LABELS[name] ??
    name
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')

  function fileTiles(group: Group): Tile[] {
    const byBrand = new Map<string, Variant[]>()
    for (const [path, url] of Object.entries(FILES)) {
      const [folder, file = ''] = path.split('/')
      if (folder !== group) continue
      const match = /^(.+)-(extended|symbol)-(color|mono|reversed)\.\w+$/.exec(file)
      if (!match) continue
      const [, brand, type, mode] = match
      const list = byBrand.get(brand) ?? []
      list.push({ type: type as Variant['type'], mode: mode as Mode, file, url })
      byBrand.set(brand, list)
    }
    return [...byBrand.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([name, variants]) => {
        const extended = variants.filter((item) => item.type === 'extended')
        const pick = (order: Mode[]) =>
          order.map((mode) => extended.find((item) => item.mode === mode)).find(Boolean) ??
          variants[0]
        return {
          name,
          label: titleCase(name),
          light: pick(['color', 'mono', 'reversed']).url,
          dark: pick(['reversed', 'color', 'mono']).url,
          note: '',
          downloads: [...variants]
            .sort(
              (a, b) =>
                a.type.localeCompare(b.type) || MODES.indexOf(a.mode) - MODES.indexOf(b.mode)
            )
            .map((variant) => ({
              key: variant.file,
              label: variant.type === 'symbol' ? `symbol ${variant.mode}` : variant.mode,
              href: variant.url,
              file: variant.file
            }))
        }
      })
  }

  const recognitions: Tile[] = RECOGNITIONS.map((item) => ({
    name: item.name,
    label: item.label,
    light: item.logoLight || item.logo,
    dark: item.logo,
    note: KIND_LABEL[item.kind],
    downloads: item.logo
      ? [{ key: item.logo, label: 'file', href: item.logo, file: `${item.name}.svg` }]
      : []
  }))

  const technology = assets.brandMarks.filter(
    (mark) => !mark.client && !mark.partner && !mark.recognition && !FRAMEWORKS.has(mark.name)
  )
  const technologyMarks = technology.filter((mark) => !mark.wordmark).map((mark) => mark.name)

  const sections = [
    { id: 'clients', title: 'Clients', unit: 'clients', tiles: fileTiles('clients') },
    { id: 'investors', title: 'Investors', unit: 'investors', tiles: fileTiles('investors') },
    { id: 'technology', title: 'Technology', unit: 'marks', tiles: [] as Tile[] },
    { id: 'partners', title: 'Partners', unit: 'partners', tiles: fileTiles('partners') },
    { id: 'recognitions', title: 'Recognitions', unit: 'recognitions', tiles: recognitions }
  ]

  const TECHNOLOGY_NOTE =
    'Theme-aware marks drawn in code. Pass the name to Marquee, QuoteTabs or ClientQuotesSection. Framework logos are in the icon set and in Marquee, not here.'

  const t = messages
</script>

<template>
  <div
    class="flex flex-col gap-(--layout-section-gap)"
    data-docs-logos
  >
    <p class="max-w-3xl text-body-md text-(--text-default)">
      {{ t.planned.templatesLogos.lead }}
    </p>
    <section
      v-for="section in sections"
      :key="section.id"
      class="flex flex-col gap-(--layout-group-gap)"
      :aria-labelledby="`logos-${section.id}`"
      :data-logos-group="section.id"
    >
      <div class="flex flex-col gap-(--spacing-2xs)">
        <h2
          :id="`logos-${section.id}`"
          class="text-heading-md text-(--text-default)"
        >
          {{ section.title }}
        </h2>
        <p class="text-body-sm text-(--text-muted)">
          {{ section.id === 'technology' ? technology.length : section.tiles.length }}
          {{ section.unit }}
        </p>
      </div>
      <template v-if="section.id === 'technology'">
        <p class="max-w-3xl text-body-sm text-(--text-muted)">{{ TECHNOLOGY_NOTE }}</p>
        <DeferredRender>
          <Marquee :marks="technologyMarks" />
        </DeferredRender>
        <ul class="grid grid-cols-1 gap-(--spacing-xs) sm:grid-cols-2 xl:grid-cols-4">
          <li
            v-for="item in technology"
            :key="item.name"
            class="flex flex-col gap-(--spacing-2xs) rounded-(--shape-control) border border-(--border-default) p-(--spacing-xs)"
          >
            <CopyText
              :value="item.name"
              size="small"
            />
            <span class="text-body-xs text-(--text-muted)">
              {{ item.label }}{{ item.wordmark ? ' · text wordmark' : '' }}
            </span>
          </li>
        </ul>
      </template>
      <ul
        v-else
        class="grid grid-cols-1 gap-(--spacing-sm) sm:grid-cols-2 xl:grid-cols-3"
      >
        <li
          v-for="tile in section.tiles"
          :key="tile.name"
          :data-logo="tile.name"
          class="flex flex-col overflow-hidden rounded-(--shape-control) border border-(--border-default)"
        >
          <div
            v-if="tile.dark"
            class="grid grid-cols-2"
          >
            <div class="logo-tile logo-tile--light">
              <img
                :src="tile.light"
                :alt="`${tile.label} logo on a light surface`"
                loading="lazy"
              />
            </div>
            <div class="logo-tile logo-tile--dark">
              <img
                :src="tile.dark"
                :alt="`${tile.label} logo on a dark surface`"
                loading="lazy"
              />
            </div>
          </div>
          <p
            v-else
            class="logo-tile text-body-sm text-(--text-muted)"
          >
            {{ TEXT_ONLY }}
          </p>
          <div class="flex flex-col gap-(--spacing-2xs) p-(--spacing-xs)">
            <span class="text-body-sm text-(--text-default)">{{ tile.label }}</span>
            <span
              v-if="tile.note"
              class="text-body-xs text-(--text-muted)"
              >{{ tile.note }}</span
            >
            <span
              v-if="tile.downloads.length"
              class="flex flex-wrap gap-x-(--spacing-xs) text-body-xs"
            >
              <Link
                v-for="download in tile.downloads"
                :key="download.key"
                :href="download.href"
                :download="download.file"
                class="min-w-6"
              >
                {{ download.label }}
              </Link>
            </span>
          </div>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
  .logo-tile {
    display: flex;
    align-items: center;
    justify-content: center;
    block-size: 6rem;
    padding: 1rem;
  }

  .logo-tile--light {
    /* stylelint-disable-next-line color-no-hex -- a fixed review ground, the same in both themes */
    background: #f5f5f5;
  }

  .logo-tile--dark {
    /* stylelint-disable-next-line color-no-hex -- a fixed review ground, the same in both themes */
    background: #000;
  }

  .logo-tile img {
    max-block-size: 100%;
    max-inline-size: 100%;
    object-fit: contain;
  }
</style>
