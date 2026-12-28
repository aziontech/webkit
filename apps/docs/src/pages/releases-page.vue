<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import { useHead } from '@unhead/vue'
  import releases from 'virtual:docs-releases'

  import DocPageHeader from '../components/docs-page-header.vue'
  import MarkdownParts from '../components/markdown-parts.vue'
  import { AREA_LABEL } from '../lib/areas'
  import { format, messages, pageTitle } from '../lib/i18n'

  const CHANGELOG = 'https://github.com/aziontech/webkit/blob/main/CHANGELOG.md'

  const t = messages
  const copy = t.planned.productUiReleases

  const breadcrumbs = [
    { label: t[AREA_LABEL['product-ui']], href: '/product-ui' },
    { label: copy.title }
  ]

  const anchor = (version: string) => `v${version.replaceAll('.', '-')}`

  const dateLabel = (date: string) => {
    const day = new Date(`${date}T00:00:00Z`)
    if (Number.isNaN(day.getTime())) return date
    return new Intl.DateTimeFormat('en-US', {
      dateStyle: 'long',
      timeZone: 'UTC'
    }).format(day)
  }

  useHead({
    title: pageTitle(copy.title),
    meta: [{ name: 'description', content: copy.summary }]
  })
</script>

<template>
  <div
    class="flex w-full flex-col gap-(--spacing-xl) px-(--spacing-md) py-(--spacing-lg) lg:px-(--spacing-xl)"
    data-docs-releases
  >
    <DocPageHeader
      :title="copy.title"
      :description="copy.summary"
      :breadcrumbs="breadcrumbs"
    />
    <p class="max-w-3xl text-body-md text-(--text-default)">{{ copy.lead }}</p>
    <EmptyState
      v-if="releases.length === 0"
      class="max-w-3xl"
      :title="t.releasesEmptyTitle"
      :description="t.releasesEmptyDescription"
      icon="az az-file-pen"
      bordered
    >
      <template #actions>
        <Button
          :label="t.releasesChangelog"
          variant="outline"
          :href="CHANGELOG"
        />
      </template>
    </EmptyState>
    <template v-else>
      <section
        v-for="release in releases"
        :id="anchor(release.version)"
        :key="release.version"
        class="flex max-w-4xl flex-col gap-(--spacing-sm)"
        :aria-labelledby="`${anchor(release.version)}-title`"
      >
        <h2
          :id="`${anchor(release.version)}-title`"
          class="text-heading-sm text-(--text-default)"
        >
          {{ release.version === 'next' ? t.releasesNext : release.version }}
        </h2>
        <p class="text-body-sm text-(--text-muted)">
          {{
            release.date
              ? format(t.releasedOn, { date: dateLabel(release.date) })
              : t.releasesPending
          }}
        </p>
        <MarkdownParts :parts="release.parts" />
      </section>
    </template>
  </div>
</template>
