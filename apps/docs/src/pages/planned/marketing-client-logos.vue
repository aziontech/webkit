<script setup lang="ts">
  import Link from '@aziontech/ui/link'
  import { computed } from 'vue'

  import { usePageMessages } from '../../lib/i18n'

  // Every client logo in the kit, one `<brand>-<type>-<colormode>` file each (see the
  // README next to them). Former clients (`former/`) and photos stay out.
  const FILES = import.meta.glob<string>(
    '../../../../../packages/ui/src/assets/logos/clients/*.{svg,png,webp}',
    { eager: true, import: 'default', query: '?no-inline' }
  )

  type Mode = 'color' | 'mono' | 'reversed'
  type Variant = { type: 'extended' | 'symbol'; mode: Mode; file: string; url: string }

  const MODES: Mode[] = ['color', 'mono', 'reversed']

  const brands = computed(() => {
    const byBrand = new Map<string, Variant[]>()
    for (const [path, url] of Object.entries(FILES)) {
      const file = path.split('/').pop() ?? ''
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
          label: name
            .split('-')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' '),
          light: pick(['color', 'mono', 'reversed']),
          dark: pick(['reversed', 'color', 'mono']),
          variants: [...variants].sort(
            (a, b) => a.type.localeCompare(b.type) || MODES.indexOf(a.mode) - MODES.indexOf(b.mode)
          )
        }
      })
  })

  const t = usePageMessages()
</script>

<template>
  <section
    class="flex flex-col gap-(--spacing-lg)"
    data-docs-client-logos
  >
    <p class="max-w-3xl text-body-md text-(--text-default)">
      {{ t.planned.templatesClientLogos.lead }}
    </p>
    <p class="text-body-sm text-(--text-muted)">{{ brands.length }} clients</p>
    <ul class="grid grid-cols-1 gap-(--spacing-sm) sm:grid-cols-2 xl:grid-cols-3">
      <li
        v-for="brand in brands"
        :key="brand.name"
        class="flex flex-col overflow-hidden rounded-(--shape-control) border border-(--border-default)"
      >
        <div class="grid grid-cols-2">
          <div class="client-logo-tile client-logo-tile--light">
            <img
              :src="brand.light.url"
              :alt="`${brand.label} logo on a light surface`"
              loading="lazy"
            />
          </div>
          <div class="client-logo-tile client-logo-tile--dark">
            <img
              :src="brand.dark.url"
              :alt="`${brand.label} logo on a dark surface`"
              loading="lazy"
            />
          </div>
        </div>
        <div class="flex flex-col gap-(--spacing-2xs) p-(--spacing-xs)">
          <span class="text-body-sm text-(--text-default)">{{ brand.label }}</span>
          <span class="flex flex-wrap gap-x-(--spacing-xs) text-body-xs">
            <Link
              v-for="variant in brand.variants"
              :key="variant.file"
              :href="variant.url"
              :download="variant.file"
            >
              {{ variant.type === 'symbol' ? `symbol ${variant.mode}` : variant.mode }}
            </Link>
          </span>
        </div>
      </li>
    </ul>
  </section>
</template>

<style scoped>
  /* Fixed canvases from the clients README (#F5F5F5 light, #000000 dark): a logo is
     judged against both, whatever theme the docs are in. */
  .client-logo-tile {
    display: flex;
    align-items: center;
    justify-content: center;
    block-size: 6rem;
    padding: 1rem;
  }

  .client-logo-tile--light {
    background: #f5f5f5;
  }

  .client-logo-tile--dark {
    background: #000;
  }

  .client-logo-tile img {
    max-block-size: 100%;
    max-inline-size: 100%;
    object-fit: contain;
  }
</style>
