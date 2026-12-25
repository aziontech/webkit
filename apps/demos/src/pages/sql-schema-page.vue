<script setup lang="ts">
  import PageHeader from '@aziontech/ui/page-header'
  import { nextTick, ref } from 'vue'
  import { useRoute } from 'vue-router'

  import EditSchema, { type SchemaEditorDialog } from '../blocks/edit-schema.vue'
  import { sampleDatabaseName } from '../blocks/view-query-editor.sample'
  import {
    addColumn,
    changeColumnType,
    createFormTable,
    deleteRows,
    insertFormRow,
    schemaTables
  } from '../lib/sql-database'

  const route = useRoute()
  const DIALOGS: SchemaEditorDialog[] = ['create', 'column', 'row']
  const requested = String(route.query.dialog ?? '') as SchemaEditorDialog
  const dialog = ref<SchemaEditorDialog>(DIALOGS.includes(requested) ? requested : 'none')
  const table = ref(String(route.query.table ?? ''))
  const loading = ref(false)

  const submit = (apply: () => void) => {
    if (loading.value) return
    loading.value = true
    setTimeout(async () => {
      loading.value = false
      await nextTick()
      apply()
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
          :tables="schemaTables"
          :database="sampleDatabaseName"
          :loading="loading"
          @create-table="(_event, created) => submit(() => createFormTable(created))"
          @add-column="
            (_event, { table: target, column }) => submit(() => addColumn(target.name, column))
          "
          @insert-row="
            (_event, { table: target, values }) => submit(() => insertFormRow(target.name, values))
          "
          @change-type="
            (_event, { table: target, column, type }) =>
              submit(() => changeColumnType(target.name, column.name, type))
          "
          @truncate="(_event, target) => submit(() => deleteRows(target.name))"
        />
      </section>
    </div>
  </div>
</template>
