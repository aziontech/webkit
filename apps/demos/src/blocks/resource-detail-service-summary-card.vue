<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CopyButton from '@aziontech/ui/copy-button'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import Item from '@aziontech/ui/item-root'
  import Popover from '@aziontech/ui/popover'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './resource-detail.resource-copy'
  import { serviceDomains as domains } from './resource-detail.sample'
  import ServiceDeploymentSettings from './resource-detail-service-deployment-settings.vue'
  import SummaryFact from './resource-detail-summary-fact.vue'
  import SummaryFacts from './resource-detail-summary-facts.vue'
  import SummarySubjectBand from './resource-detail-summary-subject-band.vue'

  export interface ServiceSummaryCardProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ServiceSummaryCardProps>(), { labels: () => ({}) })

  const environment = defineModel<string>('environment', { required: true })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const environments = [{ name: 'Production' }, { name: 'Preview' }]
  const SERVICE_ID = '1020655'
  const SERVICE_AUTHOR = 'Ethan Brooks'
  const SERVICE_CREATED_AT = 'Sep 22'

  const menu = computed(() => [
    [{ value: 'copy-url', label: copy.value.copyUrl, icon: 'az az-copy' }],
    [
      { value: 'manage-domains', label: copy.value.manageDomains, icon: 'az az-globe' },
      { value: 'settings', label: copy.value.settings, icon: 'az az-settings' }
    ]
  ])

  const MENU_TRIGGER_CLASS =
    'flex h-8 min-w-0 items-center gap-(--spacing-xs) rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface) px-(--spacing-sm) text-label-sm text-(--text-default) ' +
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
                :label="`+${domains.length - 1}`"
                :aria-label="copy.showAllHostnames(domains.length)"
              />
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

              <span
                class="sr-only"
                role="status"
                >{{ copy.generatedHostnames(domains.length) }}</span
              >
            </Popover.Content>
          </Popover>
        </template>
        <template #actions>
          <div class="contents md:hidden">
            <Tooltip :content="copy.environmentMenuHint">
              <DropdownMenu
                side="bottom"
                align="end"
                @select="
                  (_event, value) => {
                    if (value !== '__add-environment__') environment = String(value)
                  }
                "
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
                    v-for="option in environments"
                    :key="option.name"
                    :value="option.name"
                    :label="option.name"
                    :selected="option.name === environment"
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
              <Tooltip :content="copy.addCustomDomain">
                <IconButton
                  icon="az az-circle-plus"
                  variant="ghost"
                  size="small"
                  :aria-label="copy.addCustomDomain"
                />
              </Tooltip>
            </span>
          </template>
          <span class="truncate text-body-sm text-(--text-muted)"> {{ copy.none }} </span>
        </SummaryFact>

        <SummaryFact
          :label="copy.status"
          value-class=""
        >
          <StatusIndicator
            severity="success"
            :label="copy.live"
          />
        </SummaryFact>

        <SummaryFact :label="copy.serviceId">
          <span class="truncate text-body-sm tabular-nums text-(--text-default)">
            {{ SERVICE_ID }}
          </span>
          <CopyButton
            variant="outline"
            :value="SERVICE_ID"
            :aria-label="copy.copyServiceId"
            class="shrink-0"
            size="small"
          />
        </SummaryFact>

        <SummaryFact :label="copy.created">
          <span class="truncate text-body-sm text-(--text-default)">
            {{ copy.byline(SERVICE_CREATED_AT, SERVICE_AUTHOR) }}
          </span>
          <Avatar
            :alt="SERVICE_AUTHOR"
            :label="SERVICE_AUTHOR"
            size="small"
            variant="square"
            class="shrink-0"
          />
        </SummaryFact>
      </SummaryFacts>

      <ServiceDeploymentSettings :labels="labels" />
    </template>
  </Card>
</template>
