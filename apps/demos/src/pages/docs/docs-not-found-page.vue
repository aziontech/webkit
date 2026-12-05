<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DocPageHeader from '@aziontech/ui/doc-page-header'
  import DocProse from '@aziontech/ui/doc-prose'

  import { DOCS_PATHS } from '../../lib/docs'
</script>

<template>
  <article
    class="layout-column-content layout-boundary-inline flex flex-col gap-(--spacing-lg) pt-(--spacing-md) pb-(--spacing-2xl)"
  >
    <DocPageHeader
      title="Page not found"
      description="This demo holds four pages: the overview, one guide, one API reference page and the changelog."
    />
    <DocProse>
      <div
        data-doc-chrome
        class="flex flex-wrap gap-(--spacing-sm)"
      >
        <Button
          label="Go to the overview"
          variant="primary"
          size="medium"
          :href="DOCS_PATHS.home"
        />
      </div>
    </DocProse>
  </article>
</template>
