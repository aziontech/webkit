<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CopyButton from '@aziontech/ui/copy-button'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import Item from '@aziontech/ui/item-root'
  import Popover from '@aziontech/ui/popover'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './detail-resource.resource-copy'
  import { sampleService } from './detail-resource.sample'
  import ServiceDeploymentSettings, {
    type ServiceDeploymentSetting
  } from './detail-resource-service-deployment-settings.vue'
  import SummaryCreated from './detail-resource-summary-created.vue'
  import SummaryFact from './detail-resource-summary-fact.vue'
  import SummaryFacts from './detail-resource-summary-facts.vue'
  import SummarySubjectBand from './detail-resource-summary-subject-band.vue'

  /** The service the card sums up. */
  export interface ServiceSummary {
    /** The service ID. */
    id: string
    /** The generated hostnames; the first one is the primary link. */
    domains: string[]
    /** The custom domains bound to the service. */
    customDomains: string[]
    /** The environment names the switcher lists. */
    environments: string[]
    /** Who created the service. */
    author: string
    /** Their photo URL; empty shows the initials. */
    authorAvatar?: string
    /** When the service was created, as an ISO string or a Date. */
    createdAt: string | Date
    /** Whether the service answers traffic; left out, it does. */
    active?: boolean
    /** The deployment setting it deploys with; left out, the card draws no Deployment Settings band. */
    deploymentSetting?: ServiceDeploymentSetting
  }

  /** The events the service summary raises, re-emitted by the overview tab. */
  export type ServiceSummaryEmits = {
    /** An item of the service actions menu was picked. */
    select: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
    /** Add custom domain was pressed. */
    'add-domain': [event: MouseEvent]
    /** Add environment was picked in the environment menu. */
    'add-environment': [event: MouseEvent | KeyboardEvent]
  }

  export interface ServiceSummaryCardProps {
    /** The service; left out, the sample. */
    service?: ServiceSummary
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ServiceSummaryCardProps>(), {
    service: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<ServiceSummaryEmits>()

  const environment = defineModel<string>('environment', { required: true })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const service = computed(() => props.service ?? sampleService)
  const domains = computed(() => service.value.domains)

  const onEnvironmentSelect = (event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue) => {
    if (value === '__add-environment__') emit('add-environment', event)
    else environment.value = String(value)
  }

  const menu = computed(() => [
    [{ value: 'copy-url', label: copy.value.copyUrl, icon: 'az az-copy' }],
    [
      { value: 'manage-domains', label: copy.value.manageDomains, icon: 'az az-globe' },
      { value: 'settings', label: copy.value.settings, icon: 'az az-settings' }
    ]
  ])

  const MENU_TRIGGER_CLASS =
    'flex h-(--height-control-md) min-w-0 items-center gap-(--spacing-xs) rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface) px-(--spacing-sm) text-label-sm ' +
    'text-(--text-default) ' +
    'transition-colors duration-moderate-01 ease-productive-entrance motion-reduce:transition-none hover:border-(--border-strong)'
</script>

<template>
  <Card
    data-block="detail/detail-resource"
    :padded="false"
  >
    <template #default>
      <SummarySubjectBand
        icon="az az-globe"
        :label="domains[0]"
        :href="`https://${domains[0]}`"
        :visit="`https://${domains[0]}`"
        :actions-label="copy.serviceActions"
        :menu="menu"
        :labels="labels"
        @select="(event, value) => emit('select', event, value)"
      >
        <template #subject-trailing>
          <Popover
            side="bottom"
            align="start"
            size="small"
          >
            <Popover.Trigger>
              <Button
                class="shrink-0"
                variant="outline"
                size="small"
                :aria-label="copy.showAllHostnames(domains.length)"
              >
                <bdi dir="ltr">+{{ domains.length - 1 }}</bdi>
              </Button>
            </Popover.Trigger>

            <Popover.Content>
              <div
                class="flex flex-col gap-(--spacing-xs) border-b border-(--border-default) px-(--spacing-sm) pb-(--spacing-xs) pt-(--spacing-sm)"
              >
                <p class="text-label-sm text-(--text-muted)">
                  {{ copy.generatedHostnames(domains.length) }}
                </p>
              </div>

              <div
                class="max-h-(--container-xs) overflow-auto overscroll-contain p-(--spacing-2xs)"
              >
                <Item
                  v-for="domain in domains"
                  :key="domain"
                  :href="`https://${domain}`"
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="option"
                >
                  <span class="truncate">{{ domain }}</span>
                  <i
                    class="az az-external-link ms-auto shrink-0 text-body-xs leading-none"
                    aria-hidden="true"
                  />
                </Item>
              </div>

              <span class="sr-only">{{ copy.generatedHostnames(domains.length) }}</span>
            </Popover.Content>
          </Popover>
        </template>
        <template #actions>
          <div class="contents md:hidden">
            <Tooltip :content="copy.environmentMenuHint">
              <DropdownMenu
                side="bottom"
                align="end"
                @select="onEnvironmentSelect"
              >
                <DropdownMenu.Trigger>
                  <span :class="MENU_TRIGGER_CLASS">
                    <i
                      class="az az-layers shrink-0 text-(--text-muted)"
                      aria-hidden="true"
                    />
                    <span class="truncate">{{ environment }}</span>
                    <i
                      class="az az-chevron-down shrink-0 text-(--text-muted)"
                      aria-hidden="true"
                    />
                  </span>
                </DropdownMenu.Trigger>

                <DropdownMenu.Group :label="copy.environmentsGroup">
                  <DropdownMenu.Item
                    v-for="name in service.environments"
                    :key="name"
                    :value="name"
                    :label="name"
                    :selected="name === environment"
                  />
                </DropdownMenu.Group>

                <DropdownMenu.Group>
                  <DropdownMenu.Item
                    value="__add-environment__"
                    :label="copy.addEnvironment"
                  >
                    <template #leading>
                      <i
                        class="az az-plus"
                        aria-hidden="true"
                      />
                    </template>
                  </DropdownMenu.Item>
                </DropdownMenu.Group>
              </DropdownMenu>
            </Tooltip>
          </div>
        </template>
      </SummarySubjectBand>

      <SummaryFacts columns="sm:grid-cols-4">
        <SummaryFact>
          <template #label>
            <span class="flex min-w-0 items-center gap-(--spacing-2xs)">
              <span class="text-label-sm text-(--text-muted)">{{ copy.customDomains }}</span>
              <span class="-my-(--spacing-xs) flex shrink-0">
                <Tooltip :content="copy.addCustomDomain">
                  <IconButton
                    icon="az az-circle-plus"
                    variant="ghost"
                    size="small"
                    :aria-label="copy.addCustomDomain"
                    @click="(event: MouseEvent) => emit('add-domain', event)"
                  />
                </Tooltip>
              </span>
            </span>
          </template>
          <span
            v-if="service.customDomains.length"
            class="truncate text-body-sm text-(--text-default)"
            >{{ service.customDomains.join(', ') }}</span
          >
          <span
            v-else
            class="truncate text-body-sm text-(--text-muted)"
            >{{ copy.none }}</span
          >
        </SummaryFact>

        <SummaryFact
          :label="copy.status"
          value-class=""
        >
          <StatusIndicator
            :severity="service.active === false ? 'neutral' : 'success'"
            :label="service.active === false ? copy.inactive : copy.live"
          />
        </SummaryFact>

        <SummaryFact :label="copy.serviceId">
          <span class="truncate text-body-sm tabular-nums text-(--text-default)">
            <bdi>{{ service.id }}</bdi>
          </span>
          <CopyButton
            variant="outline"
            :value="service.id"
            :aria-label="copy.copyServiceId"
            class="shrink-0"
            size="small"
          />
        </SummaryFact>

        <SummaryFact :label="copy.created">
          <SummaryCreated
            :by="service.author"
            :by-avatar="service.authorAvatar"
            :at="service.createdAt"
          />
        </SummaryFact>
      </SummaryFacts>

      <ServiceDeploymentSettings
        v-if="service.deploymentSetting"
        :setting="service.deploymentSetting"
        :labels="labels"
      />
    </template>
  </Card>
</template>
