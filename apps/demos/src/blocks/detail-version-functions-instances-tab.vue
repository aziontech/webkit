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
  import { computed, reactive, ref, watch } from 'vue'

  import {
    emptyFilter,
    filterProperties,
    type FunctionInstance,
    type FunctionOption,
    isFiltered,
    type RecordListProps
  } from './detail-version.detail-version-lists'
  import { sampleFunctionInstances, sampleFunctionOptions } from './detail-version.sample'
  import { useRecordList } from './detail-version.use-record-list'
  import ListControls from './detail-version-list-controls.vue'
  import ListTabHeader from './detail-version-list-tab-header.vue'
  import ModifiedBy from './detail-version-modified-by.vue'
  import RecordDrawer from './detail-version-record-drawer.vue'
  import TableEmpty from './detail-version-table-empty.vue'

  export interface FunctionsInstancesTabProps extends RecordListProps<FunctionInstance> {
    /** The functions the drawer picks from; left out, the sample functions render. */
    functions?: FunctionOption[]
  }

  const props = withDefaults(defineProps<FunctionsInstancesTabProps>(), {
    records: undefined,
    functions: undefined,
    loading: false,
    saving: false,
    error: '',
    readonly: false
  })

  const emit = defineEmits<{
    submit: [event: Event, record: FunctionInstance]
    remove: [event: MouseEvent, record: FunctionInstance]
  }>()

  const CREATE_FUNCTION = '__create-function__'
  const functionOptions = computed(() => props.functions ?? sampleFunctionOptions)
  const functionLabel = (value: unknown) =>
    functionOptions.value.find((option) => option.value === value)?.label ?? ''

  const instanceColumns: TableColumn[] = [
    { accessorKey: 'name', header: 'Name', principal: true, hideable: false, sortable: true },
    { accessorKey: 'functionId', header: 'Function', minWidth: 160 },
    { accessorKey: 'args', header: 'Arguments', grow: 2 },
    { accessorKey: 'active', header: 'Status', minWidth: 104 },
    { accessorKey: 'modifiedAt', header: 'Last modified', minWidth: 160 }
  ]
  const {
    records: instances,
    drawerOpen,
    editingId,
    editing,
    openRecord,
    sent
  } = useRecordList(props, () => sampleFunctionInstances)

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
    if (!editingId.value) return 'Add function instance'
    return props.readonly ? 'Function instance' : 'Edit function instance'
  })
  const selectedSchema = computed(
    () => functionOptions.value.find((option) => option.value === form.functionId)?.schema ?? null
  )

  const openInstance = (instance?: FunctionInstance) => {
    form.name = instance?.name ?? ''
    form.functionId = instance?.functionId ?? ''
    form.args = { ...(instance?.args ?? {}) }
    form.argsJson = JSON.stringify(instance?.args ?? {}, null, 2)
    Object.assign(errors, { name: '', functionId: '', args: '' })
    openRecord(instance)
  }

  const onFunction = (value: string) => {
    if (value === CREATE_FUNCTION) {
      functionSelectOpen.value = false
      toast.info('Create function', {
        description: 'The function editor opens, then brings you back here with it selected.'
      })
      return
    }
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

  const parsedArgs = () => {
    if (selectedSchema.value) return form.args
    try {
      return JSON.parse(form.argsJson || '{}') as Record<string, unknown>
    } catch {
      return null
    }
  }

  const validate = () => {
    errors.name = form.name.trim() ? '' : 'Enter a name for the instance.'
    errors.functionId = form.functionId ? '' : 'Select a function.'
    errors.args = parsedArgs() ? '' : 'Write the arguments as a JSON object.'
    return !errors.name && !errors.functionId && !errors.args
  }

  const submit = (event: Event) => {
    if (!validate()) return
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
  const properties = computed(() =>
    filterProperties(instanceColumns, instances.value as unknown as Record<string, unknown>[])
  )
  const filtered = computed(() => isFiltered(query.value))
  const matchingInstances = computed(() =>
    instances.value.filter((row) =>
      matchesQuery(
        row,
        query.value,
        properties.value,
        instanceColumns.flatMap((column) => column.accessorKey ?? [])
      )
    )
  )

  const empty = computed<boolean>(() => !props.loading && matchingInstances.value.length === 0)
</script>

<template>
  <ScrollArea
    aria-label="Version settings"
    fade
  >
    <div class="flex min-h-full flex-col">
      <div
        class="layout-column layout-boundary flex min-w-0 flex-1 flex-col"
      >
        <ListTabHeader
          title="Functions Instances"
          description="Functions instantiated on this resource with their own arguments. A rule runs an instance."
          :action-label="readonly ? '' : 'Add function instance'"
          action-icon="az az-plus"
          @action="openInstance()"
        />

        <section
          :data-empty="empty || undefined"
          class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap) data-[empty]:flex-1"
        >
          <ListControls
            v-model:query="query"
            filter-label="Filter functions instances"
            :properties="properties"
            :table="tableEl"
            csv-filename="web-app-functions-instances.csv"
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
                aria-label="Functions instances"
              >
                <template #cell-name="{ row }">
                  <TableCellLink
                    :label="row.name"
                    clickable
                    @click="openInstance(row)"
                  />
                </template>
                <template #cell-functionId="{ value }">
                  <div class="flex min-w-0 items-center gap-(--spacing-xs)">
                    <Tooltip content="JavaScript">
                      <i
                        class="az-color az-javascript shrink-0 text-body-lg"
                        role="img"
                        aria-label="JavaScript"
                      />
                    </Tooltip>
                    <TableCellLink
                      :label="value"
                      :href="`/functions/${value}`"
                    />
                  </div>
                </template>
                <template #cell-args="{ value }">
                  <span class="truncate text-label-code-sm text-(--text-muted)">{{
                    JSON.stringify(value)
                  }}</span>
                </template>
                <template #cell-active="{ value }">
                  <StatusIndicator
                    :label="value ? 'Active' : 'Inactive'"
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
                    no-match="No matching functions instances"
                    empty-title="No functions instances yet"
                    icon="az az-functions"
                    :empty-action-label="readonly ? '' : 'Add function instance'"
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
        description="Pick a function and the arguments it runs with on this resource."
        :submit-label="editingId ? 'Save' : 'Add'"
        :remove-label="editingId ? 'Remove' : ''"
        :error="error"
        :saving="saving"
        :readonly="readonly"
        @submit="submit"
        @remove="remove"
      >
        <SettingsGroup
          label="General"
          hint="A function can run more than once with different arguments; the name tells the instances apart in the rules."
        >
          <Field :invalid="!!errors.name">
            <Field.Label>Name</Field.Label>
            <Input
              v-model="form.name"
              size="large"
              class="w-full"
              placeholder="product-images"
              autocomplete="off"
            />
            <Field.Error v-if="errors.name">{{ errors.name }}</Field.Error>
          </Field>
        </SettingsGroup>
        <SettingsGroup
          label="Function"
          hint="Select an existing function and set the arguments it runs with."
        >
          <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
            <Field :invalid="!!errors.functionId">
              <Field.Label>Function</Field.Label>
              <Select
                v-model:open="functionSelectOpen"
                :model-value="form.functionId"
                size="large"
                class="w-full"
                placeholder="Select a function"
                :invalid="!!errors.functionId"
                :display-value="functionLabel"
                @update:model-value="onFunction"
              >
                <Select.Trigger />
                <Select.Content>
                  <Select.Item
                    v-for="option in functionOptions"
                    :key="option.value"
                    :value="option.value"
                  >
                    {{ option.label }}
                  </Select.Item>
                  <template #footer>
                    <Select.Item
                      :value="CREATE_FUNCTION"
                      class="w-full"
                    >
                      <span class="flex items-center gap-(--spacing-xs)">
                        <i
                          class="az az-circle-plus"
                          aria-hidden="true"
                        />
                        Create function
                      </span>
                    </Select.Item>
                  </template>
                </Select.Content>
              </Select>
              <Field.Description>
                Only functions written for this resource are listed.
              </Field.Description>
              <Field.Error v-if="errors.functionId">{{ errors.functionId }}</Field.Error>
            </Field>

            <SchemaForm
              v-if="selectedSchema"
              v-model="form.args"
              :schema="selectedSchema"
            />
            <Field
              v-else-if="form.functionId"
              :invalid="!!errors.args"
            >
              <Field.Label>Arguments</Field.Label>
              <CodeEditor
                v-model="form.argsJson"
                language="json"
                path="function-instance.args.json"
                height="12rem"
                :invalid="!!errors.args"
                aria-label="Arguments"
              />
              <Field.Description>
                A JSON object, read in the function as event.args.
              </Field.Description>
              <Field.Error v-if="errors.args">{{ errors.args }}</Field.Error>
            </Field>
          </div>
        </SettingsGroup>
      </RecordDrawer>
    </div>
  </ScrollArea>
</template>
