<script setup lang="ts">
  import Brand from '@aziontech/ui/brand'
  import Button from '@aziontech/ui/button'
  import Link from '@aziontech/ui/link'
  import { useHead } from '@unhead/vue'
  import logos from 'virtual:docs-logos'
  import { computed } from 'vue'

  import CopyText from '../components/docs-copy-text.vue'
  import DocPageHeader from '../components/docs-page-header.vue'
  import InteractiveOnly from '../components/interactive-only.vue'
  import SourceDoc from '../components/source-doc.vue'
  import { format, messages, pageTitle } from '../lib/i18n'
  import { logoLockups } from '../lib/logo-downloads'

  const t = messages
  useHead({
    title: computed(() => pageTitle(t.logo)),
    meta: [{ name: 'description', content: computed(() => t.brandLead) }]
  })

  const lockups = computed(() => [
    { variant: 'default' as const, label: 'Default', text: t.brandDefault },
    { variant: 'reduced' as const, label: 'Reduced', text: t.brandReduced },
    { variant: 'extended' as const, label: 'Extended', text: t.brandExtended },
    { variant: 'tagline' as const, label: 'Tagline', text: t.brandTagline }
  ])

  const surfaces = computed(() => [
    { theme: 'dark' as const, label: t.brandOnDark },
    { theme: 'light' as const, label: t.brandOnLight }
  ])

  const treatments = computed(() => [
    {
      key: 'mono-light',
      treatment: 'monochrome' as const,
      theme: 'light' as const,
      orange: false,
      text: t.brandMonochrome
    },
    {
      key: 'mono-dark',
      treatment: 'monochrome' as const,
      theme: 'dark' as const,
      orange: false,
      text: t.brandMonochrome
    },
    {
      key: 'knockout',
      treatment: 'knockout' as const,
      theme: 'light' as const,
      orange: true,
      text: t.brandKnockout
    }
  ])

  const downloads = logoLockups(logos)
  const inkOf = (file: { ink: string; ground: string }) =>
    `${file.ink} · ${file.ground === 'dark' ? t.brandOnDark : t.brandOnLight}`
  const filesOf = (variant: string) =>
    downloads.find((group) => group.lockup === variant)?.files ?? []

  const snippet = (variant: string) => `<Brand variant="${variant}" />`
  const treatmentSnippet = (treatment: string) =>
    `<Brand variant="extended" treatment="${treatment}" />`
</script>

<template>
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
          <div
            v-if="filesOf(lockup.variant).length"
            class="flex flex-wrap items-center gap-(--spacing-xs) border-t border-(--border-default) bg-(--bg-surface) px-(--spacing-lg) py-(--spacing-sm)"
            data-docs-logo-lockup
          >
            <span class="me-(--spacing-xs) text-label-sm text-(--text-muted)">
              {{ t.brandDownloadsAction }} SVG
            </span>
            <InteractiveOnly
              v-for="file in filesOf(lockup.variant)"
              :key="file.name"
              ><Button
                :href="file.href"
                :label="inkOf(file)"
                :aria-label="`${inkOf(file)}. ${format(t.brandDownloadsFile, { name: file.name })}`"
                :download="file.name"
                variant="outline"
                size="small"
                icon="az az-download" /><template #placeholder
                ><span class="inline-flex h-7 items-center"
                  ><Link
                    :href="file.href"
                    :label="file.name"
                    :download="file.name" /></span></template
            ></InteractiveOnly>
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
      <p
        id="downloads"
        class="max-w-3xl scroll-mt-20 text-body-sm text-(--text-muted)"
      >
        {{ t.brandDownloadsLead }} {{ t.brandDownloadsFonts }}
      </p>
    </section>
    <SourceDoc route="brand-logo" />
  </div>
</template>
