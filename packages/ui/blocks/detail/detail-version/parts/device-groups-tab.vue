<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import DataTable, { type TableColumn, type TableExposed } from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import ScrollArea from '@aziontech/ui/scroll-area'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Textarea from '@aziontech/ui/textarea'
  import { matchesQuery } from '@aziontech/ui/use-collection'
  import { computed, reactive, ref, watch } from 'vue'

  import { useRecordList } from '../composables/use-record-list'
  import {
    type DeviceGroup,
    emptyFilter,
    filterProperties,
    isFiltered,
    type RecordListProps
  } from '../detail-version-lists'
  import { VERSION_COPY, type VersionCopy } from '../version-copy'
  import ListControls from './list-controls.vue'
  import ListTabHeader from './list-tab-header.vue'
  import ModifiedBy from './modified-by.vue'
  import RecordDrawer from './record-drawer.vue'
  import TableEmpty from './table-empty.vue'

  export interface DeviceGroupsTabProps extends RecordListProps<DeviceGroup> {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VersionCopy>
  }

  const props = withDefaults(defineProps<DeviceGroupsTabProps>(), {
    records: undefined,
    loading: false,
    saving: false,
    error: '',
    deleting: false,
    deleteError: '',
    readonly: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event, record: DeviceGroup]
    remove: [event: MouseEvent, record: DeviceGroup]
    /** Refresh was pressed above the list. */
    refresh: [event: MouseEvent]
    /** Columns was pressed above the list. */
    columns: [event: MouseEvent]
  }>()

  const copy = computed<VersionCopy>(() => ({ ...VERSION_COPY, ...props.labels }))

  const groupColumns = computed<TableColumn[]>(() => [
    {
      accessorKey: 'name',
      header: copy.value.columnName,
      principal: true,
      hideable: false,
      sortable: true
    },
    { accessorKey: 'userAgent', header: copy.value.columnUserAgent, grow: 2 },
    { accessorKey: 'modifiedAt', header: copy.value.columnModified, minWidth: 160 }
  ])
  const {
    records: groups,
    drawerOpen,
    editingId,
    editing,
    openRecord,
    sent,
    removeSent
  } = useRecordList(props)

  const query = ref(emptyFilter())
  const tableEl = ref<TableExposed | null>(null)

  const form = reactive({ name: '', userAgent: '' })
  const errors = reactive({ name: '', userAgent: '' })
  const drawerTitle = computed(() => {
    if (!editingId.value) return copy.value.addDeviceGroup
    return props.readonly ? copy.value.deviceGroup : copy.value.editDeviceGroup
  })

  const openGroup = (group?: DeviceGroup) => {
    form.name = group?.name ?? ''
    form.userAgent = group?.userAgent ?? ''
    errors.name = ''
    errors.userAgent = ''
    openRecord(group)
  }

  watch(
    () => form.name,
    () => (errors.name = '')
  )
  watch(
    () => form.userAgent,
    () => (errors.userAgent = '')
  )

  const validate = () => {
    const name = form.name.trim()
    if (!name) errors.name = copy.value.deviceGroupNameError
    else if (!/^[a-z0-9-]+$/.test(name)) errors.name = copy.value.deviceGroupNameFormatError
    errors.userAgent = form.userAgent.trim() ? '' : copy.value.userAgentError
    return !errors.name && !errors.userAgent
  }

  const submit = (event: Event) => {
    if (!validate()) return
    emit('submit', event, {
      id: editingId.value,
      author: editing.value?.author ?? '',
      authorAvatar: editing.value?.authorAvatar ?? '',
      modifiedAt: editing.value?.modifiedAt ?? '',
      name: form.name.trim(),
      userAgent: form.userAgent.trim()
    })
    void sent()
  }
  const remove = (event: MouseEvent) => {
    if (!editing.value) return
    emit('remove', event, editing.value)
    removeSent()
  }
  const properties = computed(() => filterProperties(groupColumns.value, groups.value))
  const filtered = computed(() => isFiltered(query.value))
  const matchingGroups = computed(() =>
    groups.value.filter((row) =>
      matchesQuery(
        row,
        query.value,
        properties.value,
        groupColumns.value.flatMap((column) => column.accessorKey ?? [])
      )
    )
  )

  const empty = computed<boolean>(() => !props.loading && matchingGroups.value.length === 0)
</script>

<template>
  <ScrollArea
    :aria-label="copy.settingsPaneLabel"
    fade
  >
    <div class="flex min-h-full flex-col">
      <div class="layout-column layout-boundary flex min-w-0 flex-1 flex-col">
        <ListTabHeader
          :title="copy.deviceGroupsTitle"
          :description="copy.deviceGroupsTabDescription"
          :action-label="readonly ? '' : copy.addDeviceGroup"
          action-icon="az az-plus"
          @action="openGroup()"
        />

        <section
          :data-empty="empty || undefined"
          class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap) data-[empty]:flex-1"
        >
          <ListControls
            v-model:query="query"
            :filter-label="copy.filterDeviceGroups"
            :properties="properties"
            :table="tableEl"
            csv-filename="web-app-device-groups.csv"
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
                :data="matchingGroups"
                :columns="groupColumns"
                row-key="id"
                sortable
                :bordered="false"
                :loading="loading"
                :aria-label="copy.deviceGroups"
              >
                <template #cell-name="{ row }">
                  <TableCellLink
                    :label="row.name"
                    clickable
                    @click="openGroup(row)"
                  />
                </template>
                <template #cell-userAgent="{ value }">
                  <span class="truncate text-body-code-sm text-(--text-muted)">{{ value }}</span>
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
                    :no-match="copy.noMatchingDeviceGroups"
                    :empty-title="copy.noDeviceGroups"
                    icon="az az-mobile"
                    :empty-action-label="readonly ? '' : copy.addDeviceGroup"
                    :labels="labels"
                    @clear="query = emptyFilter()"
                    @add="openGroup()"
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
        :description="copy.deviceGroupDrawerDescription"
        :submit-label="editingId ? copy.save : copy.add"
        :remove-label="editingId ? copy.remove : ''"
        :remove-title="copy.removeDeviceGroup"
        :record-name="editing?.name"
        :deleting="deleting"
        :delete-error="deleteError"
        :error="error"
        :saving="saving"
        :readonly="readonly"
        :labels="labels"
        @submit="submit"
        @remove="remove"
      >
        <SettingsGroup
          :label="copy.generalGroup"
          :hint="copy.deviceGroupGeneralHint"
        >
          <Field :invalid="!!errors.name">
            <Field.Label>{{ copy.nameTitle }}</Field.Label>
            <Input
              v-model="form.name"
              size="large"
              class="w-full"
              :placeholder="copy.deviceGroupNamePlaceholder"
              autocomplete="off"
              monospace
              :spellcheck="false"
            />
            <Field.Description>{{ copy.deviceGroupNameHint }}</Field.Description>
            <Field.Error v-if="errors.name">{{ errors.name }}</Field.Error>
          </Field>
        </SettingsGroup>
        <SettingsGroup
          :label="copy.matchUserAgent"
          :hint="copy.matchUserAgentHint"
        >
          <Field :invalid="!!errors.userAgent">
            <Field.Label>{{ copy.regularExpression }}</Field.Label>
            <Textarea
              v-model="form.userAgent"
              class="w-full"
              :placeholder="copy.userAgentPlaceholder"
              monospace
              :spellcheck="false"
            />
            <Field.Description>
              {{ copy.userAgentHint }}
            </Field.Description>
            <Field.Error v-if="errors.userAgent">{{ errors.userAgent }}</Field.Error>
          </Field>
        </SettingsGroup>
      </RecordDrawer>
    </div>
  </ScrollArea>
</template>
