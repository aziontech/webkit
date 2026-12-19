<script setup lang="ts">
  import PageHeader from '@aziontech/ui/page-header'
  import { ref } from 'vue'
  import { useRoute } from 'vue-router'

  import EditSchema, { type SchemaEditorDialog } from '../blocks/edit-schema.vue'

  const route = useRoute()
  const DIALOGS: SchemaEditorDialog[] = ['create', 'column', 'row']
  const requested = String(route.query.dialog ?? '') as SchemaEditorDialog
  const dialog = ref<SchemaEditorDialog>(DIALOGS.includes(requested) ? requested : 'none')
  const table = ref(String(route.query.table ?? ''))
  const loading = ref(false)

  const submit = () => {
    if (loading.value) return
    loading.value = true
    setTimeout(() => {
      loading.value = false
    }, 700)
  }
</script>

<template>
  <div class="layout-boundary">
    <div class="layout-column flex flex-col">
      <PageHeader
        title="Schema"
        description="Create tables, add columns and insert rows in this database."
      />
      <section class="layout-section-start pb-(--layout-section-gap)">
        <EditSchema
          v-model:dialog="dialog"
          v-model:table="table"
          :loading="loading"
          @create-table="submit"
          @add-column="submit"
          @insert-row="submit"
          @change-type="submit"
          @truncate="submit"
        />
      </section>
    </div>
  </div>
</template>
