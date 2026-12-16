<script setup>
  import SuggestionGroup from '@aziontech/ui/suggestion-group'

  const items = [
    { id: 'ttl', label: 'What TTL should my images use?' },
    { id: 'wildcard', label: 'How do I purge a whole folder?' },
    { id: 'origin', label: 'Why does the origin still get requests?' }
  ]
</script>

<template>
  <div class="w-full max-w-(--container-3xl)">
    <SuggestionGroup
      :items="items"
      aria-label="Follow-up questions"
      disabled
    />
  </div>
</template>
