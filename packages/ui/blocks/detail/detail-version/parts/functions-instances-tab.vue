<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import CodeEditor from '@aziontech/ui/code-editor'
  import type { TableColumn, TableExposed } from '@aziontech/ui/data-table'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import SchemaForm from '@aziontech/ui/schema-form'
  import ScrollArea from '@aziontech/ui/scroll-area'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import { toast } from '@aziontech/ui/toast'
  import Tooltip from '@aziontech/ui/tooltip'
  import { matchesQuery } from '@aziontech/ui/use-collection'
  import { useReferenceLabels } from '@aziontech/ui/use-reference-labels'
  import { computed, reactive, ref, watch } from 'vue'

  import { useRecordList } from '../composables/use-record-list'
  import {
    emptyFilter,
    filterProperties,
    type FunctionInstance,
    type FunctionOption,
    isFiltered,
    type RecordListProps
  } from '../detail-version-lists'
  import { sampleFunctionInstances, sampleFunctionOptions } from '../sample'
  import { VERSION_COPY, type VersionCopy } from '../version-copy'
  import ListControls from './list-controls.vue'
  import ListTabHeader from './list-tab-header.vue'
  import ModifiedBy from './modified-by.vue'
  import RecordDrawer from './record-drawer.vue'
  import TableEmpty from './table-empty.vue'

  export interface FunctionsInstancesTabProps extends RecordListProps<FunctionInstance> {
    /** The functions the drawer picks from; left out, the sample functions render. */
    functions?: FunctionOption[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VersionCopy>
  }

  const props = withDefaults(defineProps<FunctionsInstancesTabProps>(), {
    records: undefined,
    functions: undefined,
    loading: false,
    saving: false,
    error: '',
    readonly: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event, record: FunctionInstance]
    remove: [event: MouseEvent, record: FunctionInstance]
    /** Refresh was pressed above the list. */
    refresh: [event: MouseEvent]
    /** Columns was pressed above the list. */
    columns: [event: MouseEvent]
  }>()

  const copy = computed<VersionCopy>(() => ({ ...VERSION_COPY, ...props.labels }))

  const functionOptions = computed(() => props.functions ?? sampleFunctionOptions)
  const functionLabel = (value: unknown) =>
    functionOptions.value.find((option) => option.value === value)?.label ?? ''

  const instanceColumns = computed<TableColumn[]>(() => [
    {
      accessorKey: 'name',
      header: copy.value.columnName,
      principal: true,
      hideable: false,
      sortable: true
    },
    { accessorKey: 'functionId', header: copy.value.columnFunction, minWidth: 160 },
    { accessorKey: 'args', header: copy.value.columnArguments, grow: 2 },
    { accessorKey: 'active', header: copy.value.columnStatus, minWidth: 104 },
    { accessorKey: 'modifiedAt', header: copy.value.columnModified, minWidth: 160 }
  ])
  const {
    records: instances,
    drawerOpen,
    editingId,
    editing,
    openRecord,
    sent
  } = useRecordList(props, () => sampleFunctionInstances)

  const functionNames = useReferenceLabels({
    ids: () => instances.value.map((instance) => instance.functionId),
    noun: copy.value.functionNoun,
    known: () => functionOptions.value.map((option) => ({ id: option.value, label: option.label }))
  })

  const query = ref(emptyFilter())
  const tableEl = ref<TableExposed | null>(null)

  const functionSelectOpen = ref(false)
  const form = reactive({
    name: '',
    functionId: '',
    args: {} as Record<string, unknown>,
    argsJson: '{}'
  })
  const errors = reactive({ name: '', functionId: '', args: '' })
  const drawerTitle = computed(() => {
    if (!editingId.value) return copy.value.addFunctionInstance
    return props.readonly ? copy.value.functionInstance : copy.value.editFunctionInstance
  })
  const selectedSchema = computed(
    () => functionOptions.value.find((option) => option.value === form.functionId)?.schema ?? null
  )

  const schemaFormEl = ref<InstanceType<typeof SchemaForm> | null>(null)
  const checking = ref(false)

  const openInstance = (instance?: FunctionInstance) => {
    form.name = instance?.name ?? ''
    form.functionId = instance?.functionId ?? ''
    form.args = { ...(instance?.args ?? {}) }
    form.argsJson = JSON.stringify(instance?.args ?? {}, null, 2)
    Object.assign(errors, { name: '', functionId: '', args: '' })
    schemaFormEl.value?.clearValidation()
    openRecord(instance)
  }

  const onCreateFunction = () => {
    toast.info(copy.value.createFunction, { description: copy.value.createFunctionNote })
  }

  const onFunction = (value: string) => {
    form.functionId = value
    form.args = {}
    form.argsJson = '{}'
    errors.functionId = ''
  }

  watch(
    () => form.name,
    () => (errors.name = '')
  )
  watch(
    () => form.argsJson,
    () => (errors.args = '')
  )

  const isPlainObject = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value)

  const parsedArgs = () => {
    if (selectedSchema.value) return form.args
    try {
      const parsed: unknown = JSON.parse(form.argsJson || '{}')
      return isPlainObject(parsed) ? parsed : null
    } catch {
      return null
    }
  }

  const schemaValid = async () => {
    checking.value = true
    try {
      return (await schemaFormEl.value?.validate())?.valid ?? true
    } finally {
      checking.value = false
    }
  }

  const validate = async () => {
    if (checking.value) return false
    errors.name = form.name.trim() ? '' : copy.value.instanceNameError
    errors.functionId = form.functionId ? '' : copy.value.functionError
    errors.args = parsedArgs() ? '' : copy.value.argumentsError
    return !errors.name && !errors.functionId && !errors.args && schemaValid()
  }

  const submit = async (event: Event) => {
    if (!(await validate())) return
    emit('submit', event, {
      id: editingId.value,
      active: editing.value?.active ?? true,
      author: editing.value?.author ?? '',
      authorAvatar: editing.value?.authorAvatar ?? '',
      modifiedAt: editing.value?.modifiedAt ?? '',
      name: form.name.trim(),
      functionId: form.functionId,
      args: parsedArgs() ?? {}
    })
    void sent()
  }
  const remove = (event: MouseEvent) => {
    if (!editing.value) return
    emit('remove', event, editing.value)
    void sent()
  }
  const properties = computed(() => filterProperties(instanceColumns.value, instances.value))
  const filtered = computed(() => isFiltered(query.value))
  const matchingInstances = computed(() =>
    instances.value.filter((row) =>
      matchesQuery(
        row,
        query.value,
        properties.value,
        instanceColumns.value.flatMap((column) => column.accessorKey ?? [])
      )
    )
  )

  const empty = computed<boolean>(() => !props.loading && matchingInstances.value.length === 0)
</script>

<template>
  <ScrollArea
    :aria-label="copy.settingsPaneLabel"
    fade
  >
    <div class="flex min-h-full flex-col">
      <div class="layout-column layout-boundary flex min-w-0 flex-1 flex-col">
        <ListTabHeader
          :title="copy.functionsTitle"
          :description="copy.functionsDescription"
          :action-label="readonly ? '' : copy.addFunctionInstance"
          action-icon="az az-plus"
          @action="openInstance()"
        />

        <section
          :data-empty="empty || undefined"
          class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap) data-[empty]:flex-1"
        >
          <ListControls
            v-model:query="query"
            :filter-label="copy.filterFunctionsInstances"
            :properties="properties"
            :table="tableEl"
            csv-filename="web-app-functions-instances.csv"
            :labels="labels"
            @refresh="(event) => emit('refresh', event)"
            @columns="(event) => emit('columns', event)"
          />
          <Card
            :padded="false"
            class="flex-1"
          >
            <template #default>
              <DataTable
                ref="tableEl"
                :data="matchingInstances"
                :columns="instanceColumns"
                row-key="id"
                sortable
                :bordered="false"
                :loading="loading"
                :aria-label="copy.functionsTableLabel"
              >
                <template #cell-name="{ row }">
                  <TableCellLink
                    :label="row.name"
                    clickable
                    @click="openInstance(row)"
                  />
                </template>
                <template #cell-functionId="{ value }">
                  <StatusIndicator
                    v-if="functionNames.stateOf(value) === 'missing'"
                    severity="warning"
                    :label="functionNames.labelOf(value)"
                  />
                  <div
                    v-else
                    class="flex min-w-0 items-center gap-(--spacing-xs)"
                  >
                    <Tooltip :content="copy.javascript">
                      <i
                        class="az-color az-javascript shrink-0 text-body-lg"
                        role="img"
                        :aria-label="copy.javascript"
                      />
                    </Tooltip>
                    <TableCellLink
                      :label="functionNames.labelOf(value)"
                      :href="`/functions/${value}`"
                    />
                  </div>
                </template>
                <template #cell-args="{ value }">
                  <span class="truncate text-body-code-sm text-(--text-muted)">{{
                    JSON.stringify(value)
                  }}</span>
                </template>
                <template #cell-active="{ value }">
                  <StatusIndicator
                    :label="value ? copy.active : copy.inactive"
                    :severity="value ? 'success' : 'neutral'"
                  />
                </template>
                <template #cell-modifiedAt="{ row }">
                  <ModifiedBy
                    :author="row.author"
                    :author-avatar="row.authorAvatar"
                    :modified-at="row.modifiedAt"
                  />
                </template>
                <template #empty>
                  <TableEmpty
                    :filtered="filtered"
                    :no-match="copy.noMatchingFunctionsInstances"
                    :empty-title="copy.noFunctionsInstances"
                    icon="az az-functions"
                    :empty-action-label="readonly ? '' : copy.addFunctionInstance"
                    :labels="labels"
                    @clear="query = emptyFilter()"
                    @add="openInstance()"
                  />
                </template>
                <template #pagination>
                  <DataTablePagination :page-size="10" />
                </template>
              </DataTable>
            </template>
          </Card>
        </section>
      </div>

      <RecordDrawer
        v-model:open="drawerOpen"
        :draft="form"
        :title="drawerTitle"
        :description="copy.functionDrawerDescription"
        :submit-label="editingId ? copy.save : copy.add"
        :remove-label="editingId ? copy.remove : ''"
        :error="error"
        :saving="saving"
        :readonly="readonly"
        :labels="labels"
        @submit="submit"
        @remove="remove"
      >
        <SettingsGroup
          :label="copy.generalGroup"
          :hint="copy.functionGeneralHint"
        >
          <Field :invalid="!!errors.name">
            <Field.Label>{{ copy.nameTitle }}</Field.Label>
            <Input
              v-model="form.name"
              size="large"
              class="w-full"
              :placeholder="copy.instanceNamePlaceholder"
              autocomplete="off"
            />
            <Field.Error v-if="errors.name">{{ errors.name }}</Field.Error>
          </Field>
        </SettingsGroup>
        <SettingsGroup
          :label="copy.functionGroup"
          :hint="copy.functionGroupHint"
        >
          <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
            <Field :invalid="!!errors.functionId">
              <Field.Label>{{ copy.functionLabel }}</Field.Label>
              <Select
                v-model:open="functionSelectOpen"
                :model-value="form.functionId"
                size="large"
                class="w-full"
                :placeholder="copy.functionPlaceholder"
                :invalid="!!errors.functionId"
                :display-value="functionLabel"
                @update:model-value="onFunction"
              >
                <Select.Trigger />
                <Select.Content
                  :action-label="copy.createFunction"
                  action-icon="az az-circle-plus"
                  @action="onCreateFunction"
                >
                  <Select.Item
                    v-for="option in functionOptions"
                    :key="option.value"
                    :value="option.value"
                  >
                    {{ option.label }}
                  </Select.Item>
                </Select.Content>
              </Select>
              <Field.Description>
                {{ copy.functionHint }}
              </Field.Description>
              <Field.Error v-if="errors.functionId">{{ errors.functionId }}</Field.Error>
            </Field>

            <SchemaForm
              v-if="selectedSchema"
              :key="form.functionId"
              ref="schemaFormEl"
              v-model="form.args"
              :schema="selectedSchema"
            />
            <Field
              v-else-if="form.functionId"
              :invalid="!!errors.args"
            >
              <Field.Label>{{ copy.argumentsLabel }}</Field.Label>
              <CodeEditor
                v-model="form.argsJson"
                language="json"
                path="function-instance.args.json"
                height="12rem"
                :invalid="!!errors.args"
                :aria-label="copy.argumentsLabel"
              />
              <Field.Description>
                {{ copy.argumentsHint }}
              </Field.Description>
              <Field.Error v-if="errors.args">{{ errors.args }}</Field.Error>
            </Field>
          </div>
        </SettingsGroup>
      </RecordDrawer>
    </div>
  </ScrollArea>
</template>
