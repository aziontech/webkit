<script setup lang="ts">
  import Button from '@aziontech/ui/button'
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
  import Tag from '@aziontech/ui/tag'
  import { toast } from '@aziontech/ui/toast'
  import Tooltip from '@aziontech/ui/tooltip'
  import { matchesText } from '@aziontech/ui/use-collection'
  import { useReferenceLabels } from '@aziontech/ui/use-reference-labels'
  import { computed, reactive, ref, watch } from 'vue'

  import {
    type FunctionInstance,
    sampleFunctionInstances,
    sampleFunctionOptions as functionOptions
  } from '../sample'
  import { VERSION_COPY, type VersionCopy } from '../version-copy'
  import ListControls from './list-controls.vue'
  import ListTabHeader from './list-tab-header.vue'
  import ModifiedBy from './modified-by.vue'
  import RecordDrawer from './record-drawer.vue'
  import TableEmpty from './table-empty.vue'

  export interface FunctionsInstancesTabProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VersionCopy>
  }

  const props = withDefaults(defineProps<FunctionsInstancesTabProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    /** Refresh was pressed above the list. */
    refresh: [event: MouseEvent]
    /** Columns was pressed above the list. */
    columns: [event: MouseEvent]
  }>()

  const copy = computed<VersionCopy>(() => ({ ...VERSION_COPY, ...props.labels }))

  const CREATE_FUNCTION = '__create-function__'
  const functionLabel = (value: unknown) =>
    functionOptions.find((option) => option.value === value)?.label ?? ''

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
  const instances = ref<FunctionInstance[]>(
    sampleFunctionInstances.map((instance) => ({ ...instance, args: { ...instance.args } }))
  )

  const functionNames = useReferenceLabels({
    ids: () => instances.value.map((instance) => instance.functionId),
    noun: copy.value.functionNoun,
    known: () => functionOptions.map((option) => ({ id: option.value, label: option.label }))
  })

  const search = ref('')
  const tableEl = ref<TableExposed | null>(null)

  const drawerOpen = ref(false)
  const functionSelectOpen = ref(false)
  const editingId = ref('')
  const form = reactive({
    name: '',
    functionId: '',
    args: {} as Record<string, unknown>,
    argsJson: '{}'
  })
  const errors = reactive({ name: '', functionId: '', args: '' })
  const drawerTitle = computed(() =>
    editingId.value ? copy.value.editFunctionInstance : copy.value.addFunctionInstance
  )
  const selectedSchema = computed(
    () => functionOptions.find((option) => option.value === form.functionId)?.schema ?? null
  )

  const openInstance = (instance?: FunctionInstance) => {
    editingId.value = instance?.id ?? ''
    form.name = instance?.name ?? ''
    form.functionId = instance?.functionId ?? ''
    form.args = { ...(instance?.args ?? {}) }
    form.argsJson = JSON.stringify(instance?.args ?? {}, null, 2)
    Object.assign(errors, { name: '', functionId: '', args: '' })
    drawerOpen.value = true
  }

  const onFunction = (value: string) => {
    if (value === CREATE_FUNCTION) {
      functionSelectOpen.value = false
      toast.info(copy.value.createFunction, { description: copy.value.createFunctionNote })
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
    errors.name = form.name.trim() ? '' : copy.value.instanceNameError
    errors.functionId = form.functionId ? '' : copy.value.functionError
    errors.args = parsedArgs() ? '' : copy.value.argumentsError
    return !errors.name && !errors.functionId && !errors.args
  }

  const submit = () => {
    if (!validate()) return
    const record = {
      name: form.name.trim(),
      functionId: form.functionId,
      args: parsedArgs() ?? {}
    }
    const existing = instances.value.find((instance) => instance.id === editingId.value)
    if (existing) Object.assign(existing, record, { modifiedAt: new Date().toISOString() })
    else
      instances.value = [
        ...instances.value,
        {
          id: String(5200 + instances.value.length + 1),
          ...record,
          active: true,
          author: 'John Smith',
          modifiedAt: new Date().toISOString()
        }
      ]
    drawerOpen.value = false
    toast.success(
      existing ? copy.value.instanceSaved(record.name) : copy.value.instanceAdded(record.name),
      { description: copy.value.draftChangeNote }
    )
  }
  const matchingInstances = computed(() =>
    instances.value.filter((row) =>
      matchesText(
        row,
        search.value,
        instanceColumns.value.flatMap((column) => column.accessorKey ?? [])
      )
    )
  )
</script>

<template>
  <ScrollArea
    :aria-label="copy.settingsPaneLabel"
    fade
  >
    <div class="flex min-h-full flex-col">
      <div
        class="layout-column layout-boundary-inline flex min-w-0 flex-col pb-(--layout-section-gap) pt-(--layout-section-gap)"
      >
        <ListTabHeader
          :title="copy.functionsTitle"
          :description="copy.functionsDescription"
          :action-label="copy.addFunctionInstance"
          action-icon="az az-plus"
          @action="openInstance()"
        />

        <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap)">
          <ListControls
            v-model:search="search"
            :search-label="copy.searchFunctionsInstances"
            :table="tableEl"
            csv-filename="web-app-functions-instances.csv"
            :labels="labels"
            @refresh="(event) => emit('refresh', event)"
            @columns="(event) => emit('columns', event)"
          />
          <Card :padded="false">
            <template #default>
              <DataTable
                ref="tableEl"
                :data="matchingInstances"
                :columns="instanceColumns"
                row-key="id"
                sortable
                :bordered="false"
                :aria-label="copy.functionsTableLabel"
              >
                <template #cell-name="{ row }">
                  <Button
                    variant="link"
                    class="min-w-0 max-w-full"
                    :title="row.name"
                    @click="openInstance(row)"
                  >
                    <span class="truncate">{{ row.name }}</span>
                  </Button>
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
                  <span class="truncate text-label-code-sm text-(--text-muted)">{{
                    JSON.stringify(value)
                  }}</span>
                </template>
                <template #cell-active="{ value }">
                  <Tag
                    :label="value ? copy.active : copy.inactive"
                    :severity="value ? 'success' : 'neutral'"
                    size="medium"
                  />
                </template>
                <template #cell-modifiedAt="{ row }">
                  <ModifiedBy
                    :author="row.author"
                    :modified-at="row.modifiedAt"
                  />
                </template>
                <template #empty>
                  <TableEmpty
                    :search="search"
                    :no-match="copy.noMatchingFunctionsInstances"
                    :empty-title="copy.noFunctionsInstances"
                    icon="az az-functions"
                    :empty-action-label="copy.addFunctionInstance"
                    :labels="labels"
                    @clear="search = ''"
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
        :title="drawerTitle"
        :description="copy.functionDrawerDescription"
        :submit-label="editingId ? copy.save : copy.addFunctionInstance"
        :labels="labels"
        @submit="submit"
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
                        {{ copy.createFunction }}
                      </span>
                    </Select.Item>
                  </template>
                </Select.Content>
              </Select>
              <Field.Description>
                {{ copy.functionHint }}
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
