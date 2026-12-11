<script setup lang="ts">
  import DocChangelogEntry from '@aziontech/ui/doc-changelog-entry'
  import DocPageHeader from '@aziontech/ui/doc-page-header'
  import DocProse from '@aziontech/ui/doc-prose'

  import { DOCS_PATHS, docsReleases } from '../../lib/docs'

  const crumbs = [{ label: 'Docs', href: DOCS_PATHS.home }, { label: 'Release notes' }]
</script>

<template>
  <article
    class="layout-column-content layout-boundary-inline flex flex-col gap-(--spacing-lg) pt-(--spacing-md) pb-(--spacing-2xl)"
  >
    <DocPageHeader
      title="Release notes"
      description="What changed in Azion products, newest first."
      :breadcrumbs="crumbs"
      last-updated="2026-12-01"
    />
    <DocProse>
      <DocChangelogEntry
        v-for="release in docsReleases"
        :key="release.anchor"
        :anchor="release.anchor"
        :label="release.label"
        :title="release.title"
        :description="release.version"
        :tags="release.tags"
      >
        <ul>
          <li
            v-for="change in release.changes"
            :key="change"
          >
            {{ change }}
          </li>
        </ul>
      </DocChangelogEntry>
    </DocProse>
  </article>
</template>
