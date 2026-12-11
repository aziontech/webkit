<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DataTable, { type TableColumn, type TableExposed } from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import ScrollArea from '@aziontech/ui/scroll-area'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Textarea from '@aziontech/ui/textarea'
  import { toast } from '@aziontech/ui/toast'
  import { matchesText } from '@aziontech/ui/use-collection'
  import { computed, reactive, ref, watch } from 'vue'

  import { type DeviceGroup, sampleDeviceGroups } from '../sample'
  import { VERSION_COPY, type VersionCopy } from '../version-copy'
  import ListControls from './list-controls.vue'
  import ListTabHeader from './list-tab-header.vue'
  import ModifiedBy from './modified-by.vue'
  import RecordDrawer from './record-drawer.vue'
  import TableEmpty from './table-empty.vue'

  export interface DeviceGroupsTabProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VersionCopy>
  }

  const props = withDefaults(defineProps<DeviceGroupsTabProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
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
  const groups = ref<DeviceGroup[]>(sampleDeviceGroups.map((group) => ({ ...group })))

  const search = ref('')
  const tableEl = ref<TableExposed | null>(null)

  const drawerOpen = ref(false)
  const editingId = ref('')
  const form = reactive({ name: '', userAgent: '' })
  const errors = reactive({ name: '', userAgent: '' })
  const drawerTitle = computed(() =>
    editingId.value ? copy.value.editDeviceGroup : copy.value.addDeviceGroup
  )

  const openGroup = (group?: DeviceGroup) => {
    editingId.value = group?.id ?? ''
    form.name = group?.name ?? ''
    form.userAgent = group?.userAgent ?? ''
    errors.name = ''
    errors.userAgent = ''
    drawerOpen.value = true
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

  const submit = () => {
    if (!validate()) return
    const record = { name: form.name.trim(), userAgent: form.userAgent.trim() }
    const existing = groups.value.find((group) => group.id === editingId.value)
    if (existing) Object.assign(existing, record, { modifiedAt: new Date().toISOString() })
    else
      groups.value = [
        ...groups.value,
        {
          id: String(3100 + groups.value.length + 1),
          ...record,
          author: 'John Smith',
          modifiedAt: new Date().toISOString()
        }
      ]
    drawerOpen.value = false
    toast.success(
      existing
        ? copy.value.deviceGroupSaved(record.name)
        : copy.value.deviceGroupAdded(record.name),
      { description: copy.value.draftChangeNote }
    )
  }
  const matchingGroups = computed(() =>
    groups.value.filter((row) =>
      matchesText(
        row,
        search.value,
        groupColumns.value.flatMap((column) => column.accessorKey ?? [])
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
          :title="copy.deviceGroupsTitle"
          :description="copy.deviceGroupsTabDescription"
          :action-label="copy.addDeviceGroup"
          action-icon="az az-plus"
          @action="openGroup()"
        />

        <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap)">
          <ListControls
            v-model:search="search"
            :search-label="copy.searchDeviceGroups"
            :table="tableEl"
            csv-filename="web-app-device-groups.csv"
            :labels="labels"
            @refresh="(event) => emit('refresh', event)"
            @columns="(event) => emit('columns', event)"
          />
          <Card :padded="false">
            <template #default>
              <DataTable
                ref="tableEl"
                :data="matchingGroups"
                :columns="groupColumns"
                row-key="id"
                sortable
                :bordered="false"
                :aria-label="copy.deviceGroups"
              >
                <template #cell-name="{ row }">
                  <Button
                    variant="link"
                    class="min-w-0 max-w-full"
                    :title="row.name"
                    @click="openGroup(row)"
                  >
                    <span class="truncate">{{ row.name }}</span>
                  </Button>
                </template>
                <template #cell-userAgent="{ value }">
                  <span class="truncate text-label-code-sm text-(--text-muted)">{{ value }}</span>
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
                    :no-match="copy.noMatchingDeviceGroups"
                    :empty-title="copy.noDeviceGroups"
                    icon="az az-mobile"
                    :empty-action-label="copy.addDeviceGroup"
                    :labels="labels"
                    @clear="search = ''"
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
        :title="drawerTitle"
        :description="copy.deviceGroupDrawerDescription"
        :submit-label="editingId ? copy.save : copy.addDeviceGroup"
        :labels="labels"
        @submit="submit"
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
