<script setup>
  import Field from '@aziontech/ui/field'
  import MarkdownEditor from '@aziontech/ui/markdown-editor'
  import { ref } from 'vue'

  const note = ref('')
</script>

<template>
  <Field class="w-full max-w-(--container-md)">
    <Field.Label>Internal note</Field.Label>
    <MarkdownEditor
      v-model="note"
      placeholder="Write a note for your team"
    >
      <template #footer>
        <span
          class="ms-auto min-w-0 truncate px-(--spacing-xs) py-(--spacing-xs) text-body-xs text-(--text-muted)"
        >
          Only your team sees internal notes
        </span>
      </template>
    </MarkdownEditor>
  </Field>
</template>
