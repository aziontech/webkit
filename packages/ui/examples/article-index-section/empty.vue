<script setup>
  import ArticleIndexSection from '@aziontech/ui/article-index-section'
</script>

<template>
  <ArticleIndexSection
    anchor="posts"
    title="All articles"
    all-label="All articles"
    category-aria-label="Category"
    row-label="Read article"
    more-label="Load more"
    aria-label="Articles"
    :categories="['Developers', 'Security']"
    search-placeholder="Search articles"
    search-aria-label="Search articles"
    empty-title="No articles yet"
    empty-description="New articles appear here once they are published."
    :items="[]"
  />
</template>
