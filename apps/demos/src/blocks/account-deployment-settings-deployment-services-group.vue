<script setup lang="ts">
  import Accordion from '@aziontech/ui/accordion'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Input from '@aziontech/ui/input'
  import ListState from '@aziontech/ui/list-state'
  import Pagination from '@aziontech/ui/pagination-root'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Skeleton from '@aziontech/ui/skeleton'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Tag from '@aziontech/ui/tag'
  import { useCollection } from '@aziontech/ui/use-collection'
  import { computed } from 'vue'

  import { deploymentLabel, servicesBoundTo, settingNameIn } from './account-deployment-settings.deployment-policies'
  import {
    DEPLOYMENT_SETTINGS_COPY,
    type DeploymentSettingsCopy
  } from './account-deployment-settings.deployment-settings-copy'
  import type {
    DeploymentSettingsEnvironment,
    DeploymentSettingsService,
    DeploymentSettingsSetting
  } from './account-deployment-settings.vue'

  export interface DeploymentServicesGroupProps {
    /** Every service and its environments. */
    serviceList: DeploymentSettingsService[]
    /** Every Deployment Setting of the account. */
    settingList: DeploymentSettingsSetting[]
    /** The first load is in flight. */
    firstLoad: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DeploymentSettingsCopy>
  }

  const props = withDefaults(defineProps<DeploymentServicesGroupProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    rebind: [
      service: DeploymentSettingsService,
      environment: DeploymentSettingsEnvironment,
      value: unknown
    ]
  }>()

  const SERVICES_PAGE_SIZE = 10

  const copy = computed<DeploymentSettingsCopy>(() => ({
    ...DEPLOYMENT_SETTINGS_COPY,
    ...props.labels
  }))

  const settingName = (id: unknown): string => settingNameIn(props.settingList, id)
  const boundTo = (id: string) => servicesBoundTo(props.serviceList, id)

  const serviceRows = computed(() =>
    props.serviceList.map((service) => ({
      ...service,
      settings: service.environments
        .map((environment) => settingName(environment.settingId))
        .join(' ')
    }))
  )
  const {
    items: pagedServices,
    totalCount: matchingServiceCount,
    filterProps: serviceFilterProps,
    paginationProps: servicePaginationProps,
    filtersActive: serviceSearchActive,
    clearFilters: clearServiceSearch
  } = useCollection({
    items: serviceRows,
    columns: [{ accessorKey: 'name' }, { accessorKey: 'settings' }],
    filtering: { fields: ['name', 'settings'] },
    pagination: { pageSize: SERVICES_PAGE_SIZE, pageSizeOptions: [SERVICES_PAGE_SIZE] }
  })
  const sharedCount = computed(
    () =>
      props.serviceList.filter((service) =>
        service.environments.some((environment) => boundTo(environment.settingId).length > 1)
      ).length
  )
  const optionsFor = (environment: DeploymentSettingsEnvironment) =>
    props.settingList.filter(
      (setting) =>
        setting.deploymentPolicy === environment.deploymentPolicy ||
        setting.id === environment.settingId
    )

  const rebind = (
    service: DeploymentSettingsService,
    environment: DeploymentSettingsEnvironment,
    value: unknown
  ) => emit('rebind', service, environment, value)
</script>

<template>
  <SettingsGroup
    :label="copy.servicesLabel"
    anchor="all-services"
    :hint="copy.servicesHint"
  >
    <Card :padded="false">
      <template #default>
        <ListState
          v-if="firstLoad || !serviceList.length"
          size="medium"
          :loading="firstLoad"
          :count="serviceList.length"
          empty-icon="az az-server"
          :empty-title="copy.noServicesTitle"
          :empty-description="copy.noServicesDescription"
        >
          <template #loading>
            <div class="flex flex-col gap-(--spacing-sm) p-(--spacing-md)">
              <Skeleton
                width="40%"
                height="1.25rem"
              />
              <Skeleton height="2.5rem" />
            </div>
          </template>
        </ListState>
        <Accordion
          v-else
          type="single"
          icon-position="leading"
          collapsible
        >
          <Accordion.Item value="all-services">
            <Accordion.Trigger :heading-level="3">
              <span class="flex flex-1 flex-wrap items-center gap-(--spacing-sm)">
                <span class="text-label-md text-(--text-default)">{{ copy.servicesLabel }}</span>
                <span
                  class="text-body-sm text-(--text-muted)"
                  dir="auto"
                  >{{ copy.servicesCount(serviceList.length) }}</span
                >
                <Tag
                  v-if="sharedCount"
                  :label="copy.sharedServices(sharedCount)"
                  severity="warning"
                  size="small"
                />
              </span>
            </Accordion.Trigger>
            <Accordion.Content>
              <div class="flex min-w-0 flex-col gap-(--spacing-md)">
                <Input
                  v-bind="serviceFilterProps"
                  size="medium"
                  :placeholder="copy.searchServicesPlaceholder"
                  :aria-label="copy.searchServicesLabel"
                  class="w-full"
                >
                  <template #leading>
                    <i
                      class="az az-search"
                      aria-hidden="true"
                    />
                  </template>
                </Input>
                <ListState
                  v-if="!matchingServiceCount"
                  size="medium"
                  :count="matchingServiceCount"
                  :filtered="serviceSearchActive"
                  :no-match="copy.noMatchingServices"
                  :no-match-description="
                    copy.noMatchingServicesDescription(String(serviceFilterProps.modelValue))
                  "
                >
                  <template #no-match-actions>
                    <Button
                      :label="copy.clearSearch"
                      variant="secondary"
                      size="small"
                      @click="clearServiceSearch"
                    />
                  </template>
                </ListState>
                <ul
                  v-else
                  class="m-0 flex list-none flex-col p-0"
                  :aria-label="copy.servicesList"
                >
                  <li
                    v-for="service in pagedServices"
                    :key="service.id"
                    class="flex min-w-0 flex-col gap-(--spacing-xs) border-b border-(--border-muted) py-(--spacing-sm) last:border-b-0"
                  >
                    <TableCellLink
                      :label="service.name"
                      :href="`/workloads/${service.id}`"
                      :destination="copy.servicesDestination"
                    />
                    <div
                      v-for="environment in service.environments"
                      :key="environment.name"
                      class="flex min-w-0 flex-wrap items-center gap-(--spacing-sm)"
                    >
                      <Tag
                        :label="environment.name"
                        severity="neutral"
                        size="small"
                      />
                      <Tag
                        :label="deploymentLabel(copy, environment.deploymentPolicy)"
                        severity="info"
                        size="small"
                      />
                      <Select
                        :model-value="environment.settingId"
                        size="medium"
                        class="min-w-0 grow basis-(--container-2xs)"
                        :display-value="settingName"
                        @update:model-value="(value) => rebind(service, environment, value)"
                      >
                        <Select.Trigger
                          :aria-label="copy.settingFor(service.name, environment.name)"
                        />
                        <Select.Content>
                          <Select.Item
                            v-for="option in optionsFor(environment)"
                            :key="option.id"
                            :value="option.id"
                            :disabled="option.status === 'Inactive'"
                          >
                            {{ option.name }}
                          </Select.Item>
                        </Select.Content>
                      </Select>
                      <Tag
                        v-if="environment.auto"
                        key="auto"
                        :label="copy.linkedAutomatically"
                        severity="neutral"
                        size="small"
                      />
                      <Tag
                        key="shared"
                        v-if="boundTo(environment.settingId).length > 1"
                        :label="copy.sharedReach(boundTo(environment.settingId).length)"
                        severity="warning"
                        size="small"
                      />
                    </div>
                  </li>
                </ul>
                <Pagination
                  v-if="matchingServiceCount > SERVICES_PAGE_SIZE"
                  v-bind="servicePaginationProps"
                  :aria-label="copy.servicesPages"
                />
              </div>
            </Accordion.Content>
          </Accordion.Item>
        </Accordion>
      </template>
    </Card>
  </SettingsGroup>
</template>
