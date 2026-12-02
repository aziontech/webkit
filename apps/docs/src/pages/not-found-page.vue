<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import Link from '@aziontech/ui/link'
  import { useHead } from '@unhead/vue'
  import { computed } from 'vue'

  import { englishOnlyLang } from '../lib/areas'
  import { messages, pageTitle } from '../lib/i18n'
  import { searchOpen } from '../lib/search-open'
  import { settings } from '../lib/settings'

  const t = messages
  useHead({ title: pageTitle('Not found') })

  const sections = computed(() => [
    { to: '/brand', label: t.value.areaBrand, lang: englishOnlyLang('brand', settings.locale) },
    {
      to: '/content',
      label: t.value.areaContent,
      lang: englishOnlyLang('content', settings.locale)
    },
    { to: '/foundations', label: t.value.foundations },
    { to: '/product-ui', label: t.value.areaProductUi },
    { to: '/website', label: t.value.areaWebsite }
  ])
</script>

<template>
  <div class="flex w-full justify-center px-(--spacing-md) py-(--spacing-2xl)">
    <h1 class="sr-only">{{ t.notFound }}</h1>
    <EmptyState
      :title="t.notFound"
      :description="t.notFoundLead"
      icon="az az-compass"
    >
      <template #actions>
        <div class="flex flex-col items-center gap-(--spacing-md)">
          <div class="flex flex-wrap items-center justify-center gap-(--spacing-xs)">
            <Button
              :label="t.search"
              variant="primary"
              icon="az az-search"
              @click="searchOpen = true"
            />
            <Button
              :label="t.backHome"
              variant="outline"
              href="/"
            />
          </div>
          <nav :aria-label="t.sections">
            <ul class="m-0 flex list-none flex-wrap justify-center gap-(--spacing-md) p-0">
              <li
                v-for="section in sections"
                :key="section.to"
              >
                <Link
                  :label="section.label"
                  :href="section.to"
                  :lang="'lang' in section ? section.lang : undefined"
                />
              </li>
            </ul>
          </nav>
        </div>
      </template>
    </EmptyState>
  </div>
</template>
