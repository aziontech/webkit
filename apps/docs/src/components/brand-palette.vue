<script setup lang="ts">
  import { brandColors, brandCombinations } from '@aziontech/theme/brand-palette'
  import CopyText from '@aziontech/ui/copy-text'
  import { computed } from 'vue'

  import { contrastRatio, formatRatio } from '../lib/brand-contrast'
  import { usePageMessages } from '../lib/i18n'

  const t = usePageMessages()
  const byId = new Map(brandColors.map((color) => [color.id, color]))
  const colorOf = (id: string) => byId.get(id)

  const swatches = brandColors.map((color) => ({
    ...color,
    rgbText: color.rgb.join(' '),
    cmykText: color.cmyk.join(' ')
  }))

  const pairings = computed(() =>
    brandCombinations.flatMap((combination) => {
      const background = colorOf(combination.background)
      if (!background) return []
      return [
        {
          id: background.id,
          label: background.label,
          hex: background.hex,
          note: combination.note,
          marks: combination.marks.flatMap((id) => colorOf(id) ?? []),
          text: combination.text.flatMap((pair) => {
            const color = colorOf(pair.color)
            if (!color) return []
            return [
              {
                id: color.id,
                label: color.label,
                hex: color.hex,
                large: pair.size === 'large',
                ratio: formatRatio(contrastRatio(background.hex, color.hex)),
                size: pair.size === 'large' ? t.value.brandPaletteLarge : t.value.brandPaletteBody
              }
            ]
          })
        }
      ]
    })
  )
</script>

<template>
  <section
    class="flex flex-col gap-(--layout-group-gap)"
    data-docs-brand-palette
  >
    <h2
      id="swatches"
      class="scroll-mt-20 text-heading-sm"
    >
      {{ t.brandPaletteSwatches }}
    </h2>
    <ul class="grid grid-cols-1 gap-(--spacing-sm) sm:grid-cols-2 xl:grid-cols-3">
      <li
        v-for="color in swatches"
        :key="color.id"
        class="flex flex-col overflow-hidden rounded-(--shape-card) border border-(--border-default)"
        :data-brand-color="color.id"
      >
        <div
          class="h-24 border-b border-(--border-default)"
          :style="{ backgroundColor: color.hex }"
        />
        <div
          class="flex flex-col items-start gap-(--spacing-xs) bg-(--bg-surface) p-(--spacing-md)"
        >
          <h3 class="text-heading-xs">{{ color.label }}</h3>
          <CopyText
            :value="color.hex"
            size="small"
          />
          <dl class="grid grid-cols-[auto_1fr] gap-x-(--spacing-sm) text-body-xs">
            <dt class="text-(--text-muted)">RGB</dt>
            <dd>{{ color.rgbText }}</dd>
            <dt class="text-(--text-muted)">CMYK</dt>
            <dd>{{ color.cmykText }}</dd>
            <dt class="text-(--text-muted)">Pantone</dt>
            <dd>{{ color.pantone }}</dd>
          </dl>
          <p class="text-body-xs text-(--text-muted)">{{ color.role }}</p>
        </div>
      </li>
    </ul>
    <h2
      id="checked-pairings"
      class="scroll-mt-20 text-heading-sm"
    >
      {{ t.brandPalettePairings }}
    </h2>
    <p class="max-w-3xl text-body-sm text-(--text-muted)">{{ t.brandPalettePairingsLead }}</p>
    <ul class="grid grid-cols-1 gap-(--spacing-sm) md:grid-cols-2">
      <li
        v-for="pairing in pairings"
        :key="pairing.id"
        class="flex flex-col overflow-hidden rounded-(--shape-card) border border-(--border-default)"
        :data-brand-pairing="pairing.id"
      >
        <div
          class="flex flex-col gap-(--spacing-xs) p-(--spacing-md)"
          :style="{ backgroundColor: pairing.hex }"
        >
          <p
            v-for="text in pairing.text"
            :key="text.id"
            :data-large="text.large || null"
            class="not-data-[large]:text-body-md data-[large]:text-heading-2xl"
            :style="{ color: text.hex }"
          >
            {{ text.label }}
          </p>
          <div
            class="flex gap-(--spacing-2xs)"
            aria-hidden="true"
          >
            <span
              v-for="mark in pairing.marks"
              :key="mark.id"
              class="size-4 rounded-full"
              :style="{ backgroundColor: mark.hex }"
            />
          </div>
        </div>
        <div class="flex flex-col gap-(--spacing-2xs) bg-(--bg-surface) p-(--spacing-md)">
          <h3 class="text-heading-xs">{{ t.brandPaletteOn }} {{ pairing.label }}</h3>
          <ul class="flex flex-col text-body-xs">
            <li
              v-for="text in pairing.text"
              :key="text.id"
            >
              {{ text.label }}: {{ text.ratio }}, {{ text.size }}
            </li>
            <li class="text-(--text-muted)">
              {{ t.brandPaletteMarks }}:
              {{ pairing.marks.map((mark) => mark.label).join(', ') }}
            </li>
          </ul>
          <p class="text-body-xs text-(--text-muted)">{{ pairing.note }}</p>
        </div>
      </li>
    </ul>
  </section>
</template>
