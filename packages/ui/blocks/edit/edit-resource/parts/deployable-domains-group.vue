<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DataTable from '@aziontech/ui/data-table'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import OutcomeIcon from '@aziontech/ui/outcome-icon'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Tag from '@aziontech/ui/tag'
  import Tooltip from '@aziontech/ui/tooltip'

  import {
    type DeployableDomainRow,
    sampleDeployableDomainColumns as domainColumns
  } from '../sample'
  import { useDeployableSettingsContext } from '../use-deployable-settings'

  const emit = defineEmits<{
    remove: [event: Event, row: DeployableDomainRow]
    add: [event: MouseEvent]
  }>()

  const { saving, domains } = useDeployableSettingsContext()

  const onDomainAction = (event: Event, value: string | number, row: DeployableDomainRow) => {
    if (value === 'remove') emit('remove', event, row)
  }
</script>

<template>
  <SettingsGroup
    label="Domains"
    hint="The addresses this resource answers on, the environment each one answers in, and the certificate it is served with."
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
            <template #cell-environment="{ value }">
              <Tag
                v-if="value"
                severity="neutral"
                size="medium"
                icon="az az-layers"
                :label="value"
              />
            </template>
            <template #cell-policy="{ row, value }">
              <template v-if="row.environment">{{ value }}</template>
            </template>
            <template #cell-certificate="{ value }">
              <span class="inline-flex min-w-0 items-center gap-(--spacing-xs)">
                <OutcomeIcon
                  :severity="value ? 'success' : 'neutral'"
                  size="small"
                  :aria-label="value ? 'Verified' : undefined"
                  :aria-hidden="value ? undefined : 'true'"
                />
                <span
                  class="min-w-0 truncate"
                  :class="value ? '' : 'text-(--text-muted)'"
                  >{{ value || 'No certificate' }}</span
                >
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
                  <Tooltip content="Row actions">
                    <IconButton
                      icon="az az-ellipsis"
                      variant="outline"
                      size="small"
                      :disabled="saving"
                      :aria-label="`Actions for ${row.domain}`"
                    />
                  </Tooltip>
                </DropdownMenu.Trigger>
                <DropdownMenu.Group>
                  <DropdownMenu.Item
                    value="edit"
                    label="Edit"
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
                    label="Remove"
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
            class="flex flex-wrap items-center justify-between gap-(--spacing-xs) border-t border-(--border-muted) px-(--spacing-md) py-(--spacing-sm)"
          >
            <span class="text-body-xs text-(--text-muted)"
              >{{ domains.length }} {{ domains.length === 1 ? 'domain' : 'domains' }}</span
            >
            <Button
              type="button"
              label="Add domain"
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
