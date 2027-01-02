<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DataTable from '@aziontech/ui/data-table'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import OutcomeIcon from '@aziontech/ui/outcome-icon'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import TableCellCategory from '@aziontech/ui/table-cell-category'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './edit-resource.resource-copy'
  import { deployableDomainColumns } from './edit-resource.resource-options'
  import {
    type DeployableDomainRow,
    useDeployableSettingsContext
  } from './edit-resource.use-deployable-settings'

  export interface DeployableDomainsGroupProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<DeployableDomainsGroupProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    remove: [event: Event, row: DeployableDomainRow]
    edit: [event: Event, row: DeployableDomainRow]
    add: [event: MouseEvent]
  }>()

  const { saving, domains } = useDeployableSettingsContext()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
  const domainColumns = computed(() => deployableDomainColumns(copy.value))

  const onDomainAction = (event: Event, value: string | number, row: DeployableDomainRow) => {
    if (value === 'remove') emit('remove', event, row)
    if (value === 'edit') emit('edit', event, row)
  }
</script>

<template>
  <SettingsGroup
    :label="copy.domainsLabel"
    :hint="copy.domainsHint"
    anchor="domains"
  >
    <Card :padded="false">
      <template #default>
        <div class="flex min-w-0 flex-col">
          <DataTable
            :data="domains"
            :columns="domainColumns"
            row-key="id"
            :bordered="false"
          >
            <template #cell-environment="{ row, value }">
              <TableCellCategory
                v-if="row.environment"
                icon="az az-layers"
                :label="value"
              />
            </template>
            <template #cell-policy="{ row, value }">
              <template v-if="row.environment">{{ value }}</template>
            </template>
            <template #cell-certificate="{ value }">
              <span
                class="inline-flex min-w-0 items-center gap-(--spacing-xs)"
                :data-empty="value ? null : ''"
              >
                <OutcomeIcon
                  :severity="value ? 'success' : 'neutral'"
                  size="small"
                  :aria-label="value ? copy.certificateVerified : undefined"
                  :aria-hidden="value ? undefined : 'true'"
                />
                <span class="min-w-0 truncate in-data-[empty]:text-(--text-muted)">{{
                  value || copy.noCertificate
                }}</span>
              </span>
            </template>
            <template #cell-actions="{ row }">
              <DropdownMenu
                v-if="!row.generated"
                side="bottom"
                align="end"
                @select="(event, value) => onDomainAction(event, value, row)"
              >
                <DropdownMenu.Trigger>
                  <Tooltip :content="copy.rowActions">
                    <IconButton
                      icon="az az-ellipsis"
                      variant="outline"
                      size="small"
                      :disabled="saving"
                      :aria-label="copy.rowActionsFor(row.domain)"
                    />
                  </Tooltip>
                </DropdownMenu.Trigger>
                <DropdownMenu.Group>
                  <DropdownMenu.Item
                    value="edit"
                    :label="copy.edit"
                  >
                    <template #leading
                      ><i
                        class="az az-pencil"
                        aria-hidden="true"
                    /></template>
                  </DropdownMenu.Item>
                </DropdownMenu.Group>
                <DropdownMenu.Group>
                  <DropdownMenu.Item
                    value="remove"
                    :label="copy.remove"
                    severity="danger"
                  >
                    <template #leading
                      ><i
                        class="az az-circle-minus"
                        aria-hidden="true"
                    /></template>
                  </DropdownMenu.Item>
                </DropdownMenu.Group>
              </DropdownMenu>
            </template>
          </DataTable>

          <div
            class="flex flex-wrap items-center justify-between gap-(--spacing-xs) border-t border-(--border-muted) px-(--spacing-md) bar-lg"
          >
            <span class="text-body-xs text-(--text-muted)">{{
              copy.domainsCount(domains.length)
            }}</span>
            <Button
              type="button"
              :label="copy.addDomain"
              variant="outline"
              size="medium"
              icon="az az-plus"
              :disabled="saving"
              @click="(event: MouseEvent) => emit('add', event)"
            />
          </div>
        </div>
      </template>
    </Card>
  </SettingsGroup>
</template>
