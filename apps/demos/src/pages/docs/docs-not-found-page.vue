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
      description="No page of the docs lives at this address. Start from the overview, or search the docs from the header."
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
