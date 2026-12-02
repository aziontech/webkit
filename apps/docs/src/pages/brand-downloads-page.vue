<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DocPageHeader from '@aziontech/ui/doc-page-header'
  import { useHead } from '@unhead/vue'
  import logos from 'virtual:docs-logos'
  import { computed } from 'vue'

  import EnglishOnly from '../components/english-only.vue'
  import { format, pageMessages, pageTitle } from '../lib/i18n'
  import { logoLockups } from '../lib/logo-downloads'

  const t = pageMessages(() => true)
  useHead({
    title: computed(() => pageTitle(t.value.brandDownloads)),
    meta: [{ name: 'description', content: computed(() => t.value.brandDownloadsLead) }]
  })

  const lockups = logoLockups(logos)
</script>

<template>
  <EnglishOnly>
    <div
      class="flex w-full flex-col gap-(--spacing-2xl) px-(--spacing-md) py-(--spacing-lg) lg:px-(--spacing-xl)"
    >
      <DocPageHeader
        :title="t.brandDownloads"
        :description="t.brandDownloadsLead"
        :breadcrumbs="[{ label: t.areaBrand, href: '/brand' }, { label: t.brandDownloads }]"
      />
      <section
        v-for="group in lockups"
        :key="group.lockup"
        class="flex flex-col gap-(--spacing-md)"
        :aria-labelledby="`downloads-${group.lockup}`"
        data-docs-logo-lockup
      >
        <h2
          :id="`downloads-${group.lockup}`"
          class="text-heading-sm"
        >
          {{ group.label }}
        </h2>
        <ul class="grid grid-cols-1 gap-(--spacing-md) sm:grid-cols-2 xl:grid-cols-3">
          <li
            v-for="file in group.files"
            :key="file.name"
            class="flex"
          >
            <Card
              :padded="false"
              class="w-full"
            >
              <div
                :data-theme="file.ground"
                class="flex min-h-32 items-center justify-center bg-(--bg-canvas) px-(--spacing-lg) py-(--spacing-xl)"
              >
                <img
                  :src="file.href"
                  :alt="`${group.label} logo, ${file.ink.toLowerCase()}`"
                  class="h-10 w-auto max-w-full"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div class="flex flex-col gap-(--spacing-2xs) p-(--spacing-md)">
                <p class="break-all text-label-md text-(--text-default)">{{ file.name }}</p>
                <p class="text-body-xs text-(--text-muted)">
                  {{ file.format }} · {{ file.size }} ·
                  {{ file.ground === 'dark' ? t.brandOnDark : t.brandOnLight }}
                </p>
              </div>
              <template #footer>
                <Button
                  :href="file.href"
                  :label="t.brandDownloadsAction"
                  :aria-label="format(t.brandDownloadsFile, { name: file.name })"
                  :download="file.name"
                  variant="outline"
                  size="medium"
                  icon="az az-download"
                />
              </template>
            </Card>
          </li>
        </ul>
      </section>
      <p class="max-w-3xl text-body-sm text-(--text-muted)">{{ t.brandDownloadsFonts }}</p>
    </div>
  </EnglishOnly>
</template>
