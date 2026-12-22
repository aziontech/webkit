<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Checkbox from '@aziontech/ui/checkbox'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import ListState from '@aziontech/ui/list-state'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Table from '@aziontech/ui/table'
  import { computed, ref } from 'vue'

  import { focusById } from './account-team-permissions.team-form'
  import { TEAM_PERMISSIONS_COPY, type TeamPermissionsCopy } from './account-team-permissions.team-permissions-copy'

  type PermissionAction = 'view' | 'edit'

  interface PermissionResource {
    key: string
    label: string
    noun: string
    only?: PermissionAction
  }

  interface PermissionGroup {
    label: string
    resources: PermissionResource[]
  }

  const props = withDefaults(
    defineProps<{
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<TeamPermissionsCopy>
    }>(),
    { labels: () => ({}) }
  )

  const selected = defineModel<string[]>({ required: true })
  const error = defineModel<string>('error', { default: '' })

  const copy = computed<TeamPermissionsCopy>(() => ({ ...TEAM_PERMISSIONS_COPY, ...props.labels }))

  const groups = computed<PermissionGroup[]>(() => {
    const c = copy.value
    return [
      {
        label: c.groupApplications,
        resources: [
          { key: 'applications', label: c.resourceApplications, noun: c.nounApplications },
          { key: 'domains', label: c.resourceDomains, noun: c.nounDomains }
        ]
      },
      {
        label: c.groupSecurity,
        resources: [
          { key: 'firewall', label: c.resourceFirewall, noun: c.nounFirewall },
          { key: 'certificates', label: c.resourceCertificates, noun: c.nounCertificates }
        ]
      },
      {
        label: c.groupStorage,
        resources: [{ key: 'storage', label: c.resourceStorage, noun: c.nounStorage }]
      },
      {
        label: c.groupObservability,
        resources: [
          { key: 'metrics', label: c.resourceMetrics, noun: c.nounMetrics, only: 'view' },
          { key: 'logs', label: c.resourceLogs, noun: c.nounLogs, only: 'view' }
        ]
      },
      {
        label: c.groupBilling,
        resources: [{ key: 'billing', label: c.resourceBilling, noun: c.nounBilling }]
      },
      {
        label: c.groupAccount,
        resources: [
          { key: 'users', label: c.resourceUsers, noun: c.nounUsers },
          { key: 'tokens', label: c.resourceTokens, noun: c.nounTokens, only: 'edit' }
        ]
      }
    ]
  })

  const ACTIONS: PermissionAction[] = ['view', 'edit']
  const permissionsOf = (resource: PermissionResource): string[] =>
    ACTIONS.filter((action) => !resource.only || resource.only === action).map(
      (action) => `${resource.key}.${action}`
    )
  const groupIds = (group: PermissionGroup): string[] => group.resources.flatMap(permissionsOf)
  const allIds = computed(() => groups.value.flatMap(groupIds))

  const withUnknown = (known: string[]): string[] => [
    ...known,
    ...selected.value.filter((id) => !allIds.value.includes(id))
  ]
  const knownCount = computed(() => allIds.value.filter(isChecked).length)

  const has = (resource: PermissionResource, action: PermissionAction) =>
    permissionsOf(resource).includes(`${resource.key}.${action}`)

  const isChecked = (id: string) => selected.value.includes(id)
  const setChecked = (id: string, checked: boolean) => {
    const next = new Set(selected.value)
    if (checked) next.add(id)
    else next.delete(id)
    const [key, action] = id.split('.')
    if (checked && action === 'edit') next.add(`${key}.view`)
    if (!checked && action === 'view') next.delete(`${key}.edit`)
    selected.value = withUnknown(allIds.value.filter((item) => next.has(item)))
    error.value = ''
  }

  const groupState = (group: PermissionGroup) => {
    const ids = groupIds(group)
    const count = ids.filter(isChecked).length
    return { all: count === ids.length, some: count > 0 && count < ids.length }
  }
  const toggleGroup = (group: PermissionGroup, checked: boolean) => {
    const ids = new Set(groupIds(group))
    selected.value = checked
      ? withUnknown(allIds.value.filter((id) => ids.has(id) || isChecked(id)))
      : selected.value.filter((id) => !ids.has(id))
    error.value = ''
  }

  const query = ref('')
  const visibleGroups = computed<PermissionGroup[]>(() => {
    const needle = query.value.trim().toLowerCase()
    if (!needle) return groups.value
    return groups.value
      .map((group) => ({
        ...group,
        resources: group.label.toLowerCase().includes(needle)
          ? group.resources
          : group.resources.filter((resource) => resource.label.toLowerCase().includes(needle))
      }))
      .filter((group) => group.resources.length)
  })

  const selectAll = () => {
    selected.value = withUnknown(allIds.value)
    error.value = ''
  }
  const clearQuery = () => {
    query.value = ''
    focusById('team-permissions-filter')
  }
  const clearAll = () => {
    selected.value = []
  }
</script>

<template>
  <SettingsGroup
    :label="copy.permissions"
    :hint="copy.permissionsHint(knownCount, allIds.length)"
  >
    <Card>
      <template #default>
        <div class="flex flex-col gap-(--spacing-md)">
          <div class="flex flex-wrap items-center gap-(--spacing-xs)">
            <div class="min-w-0 grow basis-(--container-3xs)">
              <Input
                id="team-permissions-filter"
                v-model="query"
                :placeholder="copy.filterPermissions"
                :aria-label="copy.filterPermissions"
                class="w-full"
              >
                <template #leading>
                  <i
                    class="az az-search"
                    aria-hidden="true"
                  />
                </template>
              </Input>
            </div>
            <Button
              type="button"
              :label="copy.selectAll"
              variant="outline"
              size="medium"
              @click="selectAll"
            />
            <Button
              type="button"
              :label="copy.clear"
              variant="ghost"
              size="medium"
              @click="clearAll"
            />
          </div>

          <Alert
            v-if="error"
            severity="danger"
            size="small"
            :label="error"
          />

          <ListState
            v-if="!visibleGroups.length"
            size="medium"
            :count="visibleGroups.length"
            :filtered="query.trim() !== ''"
            :no-match="copy.noMatchingPermissions"
            :no-match-description="copy.noPermissionMatches(query)"
          >
            <template #no-match-actions>
              <Button
                type="button"
                :label="copy.clearFilter"
                variant="secondary"
                size="small"
                @click="clearQuery"
              />
            </template>
          </ListState>
          <Table
            v-else
            bordered
            :aria-label="copy.permissionsTableLabel"
          >
            <Table.Header>
              <Table.Row>
                <Table.HeadCell principal>{{ copy.resource }}</Table.HeadCell>
                <Table.HeadCell align="center">{{ copy.view }}</Table.HeadCell>
                <Table.HeadCell align="center">{{ copy.editAction }}</Table.HeadCell>
              </Table.Row>
            </Table.Header>
            <Table.Body
              v-for="group in visibleGroups"
              :key="group.label"
            >
              <Table.Row>
                <Table.Cell principal>
                  <Field orientation="horizontal">
                    <Checkbox
                      :model-value="groupState(group).all"
                      :indeterminate="groupState(group).some"
                      @update:model-value="(checked) => toggleGroup(group, checked)"
                    />
                    <Field.Label>
                      <span class="text-label-md">{{ group.label }}</span>
                    </Field.Label>
                  </Field>
                </Table.Cell>
                <Table.Cell align="center" />
                <Table.Cell align="center" />
              </Table.Row>
              <Table.Row
                v-for="resource in group.resources"
                :key="resource.key"
              >
                <Table.Cell principal>
                  <span class="ps-(--spacing-xl) text-body-sm text-(--text-default)">{{
                    resource.label
                  }}</span>
                </Table.Cell>
                <Table.Cell
                  v-for="action in ACTIONS"
                  :key="action"
                  align="center"
                >
                  <Checkbox
                    v-if="has(resource, action)"
                    :model-value="isChecked(`${resource.key}.${action}`)"
                    :aria-label="
                      action === 'view'
                        ? copy.viewResource(resource.noun)
                        : copy.editResource(resource.noun)
                    "
                    @update:model-value="
                      (checked) => setChecked(`${resource.key}.${action}`, checked)
                    "
                  />
                  <span
                    v-else
                    class="text-body-sm text-(--text-muted)"
                    >–<span class="sr-only">{{ copy.notAvailable }}</span></span
                  >
                </Table.Cell>
              </Table.Row>
            </Table.Body>
          </Table>
          <p class="text-body-xs text-(--text-muted)">
            {{ copy.editIncludesView }}
          </p>
        </div>
      </template>
    </Card>
  </SettingsGroup>
</template>
