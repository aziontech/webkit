<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CopyText from '@aziontech/ui/copy-text'
  import DocPageHeader from '@aziontech/ui/doc-page-header'
  import EmptyState from '@aziontech/ui/empty-state'
  import Illustration from '@aziontech/ui/illustration'
  import { useHead } from '@unhead/vue'
  import assets from 'virtual:docs-assets'
  import { computed } from 'vue'

  import EnglishOnly from '../components/english-only.vue'
  import SourceDoc from '../components/source-doc.vue'
  import { index } from '../lib/data'
  import { pageMessages, pageTitle } from '../lib/i18n'

  const t = pageMessages(() => true)
  useHead({
    title: computed(() => pageTitle(t.value.illustration)),
    meta: [{ name: 'description', content: computed(() => t.value.illustrationsLead) }]
  })

  const llms = (slug: string) => index.foundationLlms[slug]
</script>

<template>
  <EnglishOnly>
    <div
      class="flex w-full flex-col gap-(--spacing-2xl) px-(--spacing-md) py-(--spacing-lg) lg:px-(--spacing-xl)"
    >
      <DocPageHeader
        :title="t.illustration"
        :description="t.illustrationsLead"
        :breadcrumbs="[{ label: t.areaBrand, href: '/brand' }, { label: t.illustration }]"
      />

      <section
        id="illustrations"
        class="flex scroll-mt-20 flex-col gap-(--spacing-md)"
        aria-labelledby="illustrations-title"
      >
        <div class="flex flex-wrap items-end justify-between gap-(--spacing-sm)">
          <h2
            id="illustrations-title"
            class="flex items-baseline gap-(--spacing-xs) text-heading-md"
          >
            {{ t.illustrations }}
            <span class="text-body-sm text-(--text-muted)">{{ assets.illustrations.length }}</span>
          </h2>
          <Button
            v-if="llms('illustrations')"
            :label="t.viewMarkdown"
            :aria-label="`${t.viewMarkdown} ${t.newTab}`"
            variant="ghost"
            size="medium"
            icon="az az-file"
            :href="llms('illustrations')"
            target="_blank"
          />
        </div>
        <ul class="grid grid-cols-1 gap-(--spacing-sm) sm:grid-cols-2 xl:grid-cols-3">
          <li
            v-for="name in assets.illustrations"
            :key="name"
            class="flex"
          >
            <Card class="w-full">
              <div class="flex flex-col gap-(--spacing-xs)">
                <div
                  class="flex aspect-video items-center justify-center overflow-hidden rounded-(--shape-control) bg-(--bg-canvas)"
                >
                  <Illustration
                    :name="name"
                    class="max-h-full w-full"
                  />
                </div>
                <CopyText
                  :value="name"
                  size="small"
                  wrap-lines
                />
              </div>
            </Card>
          </li>
        </ul>
      </section>
      <section
        id="photography"
        class="flex max-w-3xl scroll-mt-20 flex-col gap-(--spacing-md)"
        aria-labelledby="photography-title"
        data-docs-planned
      >
        <h2
          id="photography-title"
          class="text-heading-md"
        >
          {{ t.brandPhotography }}
        </h2>
        <p class="text-body-md text-(--text-default)">{{ t.brandPhotographyLead }}</p>
        <EmptyState
          :title="t.comingSoon"
          :description="t.brandPhotographyNote"
          icon="az az-file-pen"
          bordered
        />
      </section>
      <SourceDoc route="brand-illustration" />
    </div>
  </EnglishOnly>
</template>
