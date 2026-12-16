<script setup>
  import Field from '@aziontech/ui/field'
  import TagEditor from '@aziontech/ui/tag-editor'
  import { ref } from 'vue'

  const tags = ref([
    { key: 'team', value: 'payments', existing: true },
    { key: 'cost-center', value: 'cc-1042', existing: true }
  ])
</script>

<template>
  <Field
    disabled
    class="w-full"
  >
    <Field.Title>Resource tags</Field.Title>
    <TagEditor
      v-model:tags="tags"
      disabled
    />
    <Field.Description>Tags can be edited again when the deployment finishes.</Field.Description>
  </Field>
</template>
