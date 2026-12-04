<script setup lang="ts">
  import Brand from '@aziontech/ui/brand'
  import CopyText from '@aziontech/ui/copy-text'
  import DocPageHeader from '@aziontech/ui/doc-page-header'
  import { useHead } from '@unhead/vue'
  import { computed } from 'vue'

  import EnglishOnly from '../components/english-only.vue'
  import SourceDoc from '../components/source-doc.vue'
  import { pageMessages, pageTitle } from '../lib/i18n'

  const t = pageMessages(() => true)
  useHead({
    title: computed(() => pageTitle(t.value.logo)),
    meta: [{ name: 'description', content: computed(() => t.value.brandLead) }]
  })

  const lockups = computed(() => [
    { variant: 'default' as const, label: 'Default', text: t.value.brandDefault },
    { variant: 'reduced' as const, label: 'Reduced', text: t.value.brandReduced },
    { variant: 'extended' as const, label: 'Extended', text: t.value.brandExtended },
    { variant: 'tagline' as const, label: 'Tagline', text: t.value.brandTagline }
  ])

  const surfaces = computed(() => [
    { theme: 'dark' as const, label: t.value.brandOnDark },
    { theme: 'light' as const, label: t.value.brandOnLight }
  ])

  const treatments = computed(() => [
    {
      key: 'mono-light',
      treatment: 'monochrome' as const,
      theme: 'light' as const,
      orange: false,
      text: t.value.brandMonochrome
    },
    {
      key: 'mono-dark',
      treatment: 'monochrome' as const,
      theme: 'dark' as const,
      orange: false,
      text: t.value.brandMonochrome
    },
    {
      key: 'knockout',
      treatment: 'knockout' as const,
      theme: 'light' as const,
      orange: true,
      text: t.value.brandKnockout
    }
  ])

  const snippet = (variant: string) => `<Brand variant="${variant}" />`
  const treatmentSnippet = (treatment: string) =>
    `<Brand variant="extended" treatment="${treatment}" />`
</script>

<template>
  <EnglishOnly>
    <div
      class="flex w-full flex-col gap-(--spacing-2xl) px-(--spacing-md) py-(--spacing-lg) lg:px-(--spacing-xl)"
    >
      <DocPageHeader
        :title="t.logo"
        :description="t.brandLead"
        :breadcrumbs="[{ label: t.areaBrand, href: '/brand' }, { label: t.logo }]"
      />

      <section
        id="brand"
        class="flex scroll-mt-20 flex-col gap-(--spacing-md)"
        :aria-label="t.logo"
      >
        <ul
          class="flex flex-col divide-y divide-(--border-default) overflow-hidden rounded-(--shape-card) border border-(--border-default)"
        >
          <li
            v-for="lockup in lockups"
            :key="lockup.variant"
            class="flex flex-col"
          >
            <div
              class="flex flex-col items-start gap-(--spacing-sm) bg-(--bg-surface) px-(--spacing-lg) py-(--spacing-md) sm:flex-row sm:justify-between sm:gap-(--spacing-md)"
            >
              <div class="flex flex-col gap-(--spacing-2xs)">
                <h2 class="text-heading-xs">{{ lockup.label }}</h2>
                <p class="max-w-sm text-body-xs text-(--text-muted)">{{ lockup.text }}</p>
              </div>
              <CopyText
                :value="snippet(lockup.variant)"
                size="small"
                wrap-lines
              />
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2">
              <div
                v-for="surface in surfaces"
                :key="surface.theme"
                :data-theme="surface.theme"
                class="relative flex min-h-48 items-center justify-center bg-(--bg-canvas) px-(--spacing-xl) py-(--spacing-2xl) text-(--text-default)"
              >
                <span
                  class="absolute start-(--spacing-md) top-(--spacing-sm) text-label-sm text-(--text-muted)"
                >
                  {{ surface.label }}
                </span>
                <Brand
                  :variant="lockup.variant"
                  size="large"
                  :data-wide="lockup.variant === 'tagline' || null"
                  class="not-data-[wide]:[&>svg]:h-12! md:not-data-[wide]:[&>svg]:h-16!"
                />
              </div>
            </div>
          </li>
        </ul>
        <div class="flex flex-col gap-(--spacing-2xs)">
          <h2 class="text-heading-sm">{{ t.brandTreatments }}</h2>
          <p class="max-w-3xl text-body-sm text-(--text-muted)">{{ t.brandTreatmentsLead }}</p>
        </div>
        <ul class="grid grid-cols-1 gap-(--spacing-sm) md:grid-cols-3">
          <li
            v-for="item in treatments"
            :key="item.key"
            class="flex flex-col overflow-hidden rounded-(--shape-card) border border-(--border-default)"
          >
            <div
              :data-theme="item.theme"
              :data-orange="item.orange || null"
              class="flex min-h-36 items-center justify-center bg-(--bg-canvas) p-(--spacing-xl) text-(--text-default) data-[orange]:bg-(--primary)"
            >
              <Brand
                variant="extended"
                :treatment="item.treatment"
                size="large"
                class="[&>svg]:h-12!"
              />
            </div>
            <div
              class="flex flex-col items-start gap-(--spacing-xs) bg-(--bg-surface) px-(--spacing-md) py-(--spacing-sm)"
            >
              <p class="text-body-xs text-(--text-muted)">{{ item.text }}</p>
              <CopyText
                :value="treatmentSnippet(item.treatment)"
                size="small"
                wrap-lines
              />
            </div>
          </li>
        </ul>
      </section>
      <SourceDoc route="brand-logo" />
    </div>
  </EnglishOnly>
</template>
