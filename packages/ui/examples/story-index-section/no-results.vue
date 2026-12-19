<script setup>
  import StoryIndexSection from '@aziontech/ui/story-index-section'
</script>

<template>
  <StoryIndexSection
    anchor="cases"
    title="Companies building with Azion"
    aria-label="Success stories"
    :items="[]"
    :facets="[
      {
        id: 'industry',
        label: 'Industry',
        allLabel: 'All industries',
        options: [
          { value: 'Media', label: 'Media' },
          { value: 'Retail', label: 'Retail' },
          { value: 'Tech', label: 'Tech' }
        ]
      },
      {
        id: 'solution',
        label: 'Solution',
        allLabel: 'All solutions',
        options: [
          { value: 'Build', label: 'Build' },
          { value: 'Deploy', label: 'Deploy' },
          { value: 'Secure', label: 'Secure' }
        ]
      }
    ]"
    search-placeholder="Search by company or story"
    search-short-placeholder="Search stories"
    search-aria-label="Search success stories"
    empty-title="No success stories published yet."
  />
</template>
