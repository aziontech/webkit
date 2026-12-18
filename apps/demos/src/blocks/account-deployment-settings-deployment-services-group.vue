<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ListState from '@aziontech/ui/list-state'
  import Pagination from '@aziontech/ui/pagination-root'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import Select from '@aziontech/ui/select'
  import Skeleton from '@aziontech/ui/skeleton'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Tag from '@aziontech/ui/tag'
  import { type FilteringProperty, useCollection } from '@aziontech/ui/use-collection'
  import { computed } from 'vue'

  import {
    deploymentLabel,
    fitsEnvironment,
    servicesBoundTo,
    settingNameIn
  } from './account-deployment-settings.deployment-policies'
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
    /** The address of a service's page; without it the service name is plain text. */
    serviceHref?: (service: DeploymentSettingsService) => string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DeploymentSettingsCopy>
  }

  const props = withDefaults(defineProps<DeploymentServicesGroupProps>(), {
    serviceHref: undefined,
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
  const environmentsOn = (id: string) =>
    props.serviceList
      .flatMap((service) => service.environments)
      .filter((env) => env.settingId === id).length

  const serviceRows = computed(() =>
    props.serviceList.map((service) => ({
      ...service,
      settings: service.environments
        .map((environment) => settingName(environment.settingId))
        .join(' '),
      settingNames: service.environments.map((environment) => settingName(environment.settingId)),
      environmentNames: service.environments.map((environment) => environment.name)
    }))
  )
  const serviceProperties = computed<FilteringProperty[]>(() => [
    { key: 'name', label: copy.value.filterService },
    {
      key: 'settingNames',
      label: copy.value.filterSetting,
      options: props.settingList.map((setting) => ({ value: setting.name }))
    },
    {
      key: 'environmentNames',
      label: copy.value.filterEnvironment,
      options: [
        ...new Set(
          props.serviceList.flatMap((service) => service.environments.map((env) => env.name))
        )
      ].map((value) => ({ value }))
    }
  ])
  const {
    items: pagedServices,
    totalCount: matchingServiceCount,
    propertyFilterProps: serviceFilterProps,
    paginationProps: servicePaginationProps,
    clearFilters: clearServiceSearch
  } = useCollection({
    items: serviceRows,
    columns: [{ accessorKey: 'name' }, { accessorKey: 'settings' }],
    filtering: { fields: ['name', 'settings'] },
    propertyFiltering: { properties: serviceProperties },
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
        setting.id === environment.settingId ||
        (fitsEnvironment(setting, environment) &&
          (setting.deploymentPolicy !== 'latest' || !environmentsOn(setting.id)))
    )

  const rebind = (
    service: DeploymentSettingsService,
    environment: DeploymentSettingsEnvironment,
    value: unknown
  ) => emit('rebind', service, environment, value)
</script>

<template>
  <section
    v-if="firstLoad || !serviceList.length"
    key="state"
    :data-empty="!firstLoad || undefined"
    class="flex min-h-0 flex-col data-[empty]:flex-1"
  >
    <Card
      :padded="false"
      class="flex-1"
    >
      <div class="flex flex-1 flex-col justify-center">
        <ListState
          size="medium"
          :heading-level="2"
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
      </div>
    </Card>
  </section>
  <div
    v-else
    :data-empty="!matchingServiceCount || undefined"
    class="flex min-h-0 min-w-0 flex-col gap-(--layout-group-gap) data-[empty]:flex-1"
  >
    <header class="flex flex-wrap items-center gap-(--layout-group-gap)">
      <div class="flex min-w-0 grow basis-(--container-2xs)">
        <PropertyFilter
          v-bind="serviceFilterProps"
          :show-clear="serviceFilterProps.totalCount > 0"
          :placeholder="copy.filterServices"
          :aria-label="copy.filterServices"
        />
      </div>
      <p class="m-0 flex min-w-0 flex-wrap items-center gap-(--spacing-sm)">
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
      </p>
    </header>
    <Card
      :padded="false"
      class="flex-1"
    >
      <div
        v-if="!matchingServiceCount"
        class="flex flex-1 flex-col justify-center"
      >
        <ListState
          size="medium"
          :heading-level="2"
          :count="matchingServiceCount"
          filtered
          :no-match="copy.noMatchingServices"
          :no-match-description="copy.noMatchingServicesDescription"
        >
          <template #no-match-actions>
            <Button
              :label="copy.clearFilters"
              variant="secondary"
              size="small"
              @click="clearServiceSearch"
            />
          </template>
        </ListState>
      </div>
      <ul
        v-else
        class="m-0 flex list-none flex-col p-0"
        :aria-label="copy.servicesList"
      >
        <li
          v-for="service in pagedServices"
          :key="service.id"
          class="flex min-w-0 flex-col gap-(--spacing-xs) border-b border-(--border-muted) p-(--spacing-md) last:border-b-0"
        >
          <TableCellLink
            :label="service.name"
            :href="serviceHref?.(service)"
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
              <Select.Trigger :aria-label="copy.settingFor(service.name, environment.name)" />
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
    </Card>
    <Pagination
      v-if="matchingServiceCount > SERVICES_PAGE_SIZE"
      v-bind="servicePaginationProps"
      :aria-label="copy.servicesPages"
    />
  </div>
</template>
