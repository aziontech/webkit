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

  import {
    type DeviceGroup,
    emptyFilter,
    filterProperties,
    isFiltered,
    type RecordListProps
  } from './detail-version.detail-version-lists'
  import { sampleDeviceGroups } from './detail-version.sample'
  import { useRecordList } from './detail-version.use-record-list'
  import ListControls from './detail-version-list-controls.vue'
  import ListTabHeader from './detail-version-list-tab-header.vue'
  import ModifiedBy from './detail-version-modified-by.vue'
  import RecordDrawer from './detail-version-record-drawer.vue'
  import TableEmpty from './detail-version-table-empty.vue'

  const props = withDefaults(defineProps<RecordListProps<DeviceGroup>>(), {
    records: undefined,
    loading: false,
    saving: false,
    error: '',
    readonly: false
  })

  const emit = defineEmits<{
    submit: [event: Event, record: DeviceGroup]
    remove: [event: MouseEvent, record: DeviceGroup]
  }>()

  const groupColumns: TableColumn[] = [
    { accessorKey: 'name', header: 'Name', principal: true, hideable: false, sortable: true },
    { accessorKey: 'userAgent', header: 'User-Agent match', grow: 2 },
    { accessorKey: 'modifiedAt', header: 'Last modified', minWidth: 160 }
  ]
  const {
    records: groups,
    drawerOpen,
    editingId,
    editing,
    openRecord,
    sent
  } = useRecordList(props, () => sampleDeviceGroups)

  const query = ref(emptyFilter())
  const tableEl = ref<TableExposed | null>(null)

  const form = reactive({ name: '', userAgent: '' })
  const errors = reactive({ name: '', userAgent: '' })
  const drawerTitle = computed(() => {
    if (!editingId.value) return 'Add device group'
    return props.readonly ? 'Device group' : 'Edit device group'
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
    if (!name) errors.name = 'Enter a name for the device group.'
    else if (!/^[a-z0-9-]+$/.test(name))
      errors.name = 'Use lowercase letters, numbers and hyphens only.'
    errors.userAgent = form.userAgent.trim() ? '' : 'Enter a regular expression.'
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
    void sent()
  }
  const properties = computed(() =>
    filterProperties(groupColumns, groups.value as unknown as Record<string, unknown>[])
  )
  const filtered = computed(() => isFiltered(query.value))
  const matchingGroups = computed(() =>
    groups.value.filter((row) =>
      matchesQuery(
        row,
        query.value,
        properties.value,
        groupColumns.flatMap((column) => column.accessorKey ?? [])
      )
    )
  )

  const empty = computed<boolean>(() => !props.loading && matchingGroups.value.length === 0)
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
          title="Device Groups"
          description="Group requests by their User-Agent, then vary cache and rules by group."
          :action-label="readonly ? '' : 'Add device group'"
          action-icon="az az-plus"
          @action="openGroup()"
        />

        <section
          :data-empty="empty || undefined"
          class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap) data-[empty]:flex-1"
        >
          <ListControls
            v-model:query="query"
            filter-label="Filter device groups"
            :properties="properties"
            :table="tableEl"
            csv-filename="web-app-device-groups.csv"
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
                aria-label="Device groups"
              >
                <template #cell-name="{ row }">
                  <TableCellLink
                    :label="row.name"
                    clickable
                    @click="openGroup(row)"
                  />
                </template>
                <template #cell-userAgent="{ value }">
                  <span class="truncate text-label-code-sm text-(--text-muted)">{{ value }}</span>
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
                    no-match="No matching device groups"
                    empty-title="No device groups yet"
                    icon="az az-mobile"
                    :empty-action-label="readonly ? '' : 'Add device group'"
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
        description="Requests whose User-Agent matches the expression belong to the group."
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
          hint="Names the group in the rules that reference it, so renaming it means revisiting those rules."
        >
          <Field :invalid="!!errors.name">
            <Field.Label>Name</Field.Label>
            <Input
              v-model="form.name"
              size="large"
              class="w-full"
              placeholder="mobile"
              autocomplete="off"
              monospace
              :spellcheck="false"
            />
            <Field.Description>Lowercase letters, numbers and hyphens.</Field.Description>
            <Field.Error v-if="errors.name">{{ errors.name }}</Field.Error>
          </Field>
        </SettingsGroup>
        <SettingsGroup
          label="Match to User-Agent"
          hint="Every request whose User-Agent header matches this expression belongs to the group."
        >
          <Field :invalid="!!errors.userAgent">
            <Field.Label>Regular expression</Field.Label>
            <Textarea
              v-model="form.userAgent"
              class="w-full"
              placeholder="(Mobile|iP(hone|od)|Android)"
              monospace
              :spellcheck="false"
            />
            <Field.Description>
              Matched against the full header value, so anchor the pattern when you need one.
            </Field.Description>
            <Field.Error v-if="errors.userAgent">{{ errors.userAgent }}</Field.Error>
          </Field>
        </SettingsGroup>
      </RecordDrawer>
    </div>
  </ScrollArea>
</template>
