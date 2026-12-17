<script setup>
  import IconButton from '@aziontech/ui/icon-button'
  import LanguageSelect from '@aziontech/ui/language-select'
  import SearchTrigger from '@aziontech/ui/search-trigger'
  import { ref } from 'vue'

  const locale = ref('en')
</script>

<template>
  <div
    class="flex items-center justify-end gap-(--spacing-xs) border-b border-(--border-default) pb-(--spacing-sm)"
  >
    <SearchTrigger label="Search" />
    <LanguageSelect
      v-model="locale"
      variant="ghost"
    />
    <IconButton
      icon="az az-github"
      variant="outline"
      size="medium"
      aria-label="GitHub (opens in a new tab)"
      href="https://github.com/aziontech/webkit"
      target="_blank"
    />
  </div>
</template>
