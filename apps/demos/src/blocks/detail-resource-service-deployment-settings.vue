<script setup lang="ts">
  import Accordion from '@aziontech/ui/accordion'
  import Alert from '@aziontech/ui/alert'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './detail-resource.resource-copy'

  /** The deployment setting a service deploys with. */
  export interface ServiceDeploymentSetting {
    /** Its name. */
    name: string
    /** The address that opens it; left out, the name is plain text. */
    href?: string
    /** Its binding policy: `strict`, or the words to show. */
    bindingPolicy?: string
    /** Its deployment policy: `single`, or the words to show. */
    deploymentPolicy?: string
    /** Whether canary is on. */
    canary?: boolean
    /** Whether skew protection is on. */
    skewProtection?: boolean
    /** The other services that deploy with it, named in the warning. */
    sharedWith?: string[]
  }

  export interface ServiceDeploymentSettingsProps {
    /** The deployment setting of the service. */
    setting: ServiceDeploymentSetting
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ServiceDeploymentSettingsProps>(), {
    labels: () => ({})
  })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const sharedWith = computed(() => props.setting.sharedWith ?? [])
  const policies = computed(() => {
    const { bindingPolicy = '', deploymentPolicy = '' } = props.setting
    return [
      {
        label: copy.value.bindingPolicy,
        value: bindingPolicy === 'strict' ? copy.value.bindingPolicyStrict : bindingPolicy
      },
      {
        label: copy.value.deploymentPolicy,
        value: deploymentPolicy === 'single' ? copy.value.deploymentPolicySingle : deploymentPolicy
      }
    ].filter((policy) => policy.value)
  })
  const capabilities = computed(() =>
    [
      { label: copy.value.canary, enabled: props.setting.canary },
      { label: copy.value.skewProtection, enabled: props.setting.skewProtection }
    ].filter((capability) => capability.enabled !== undefined)
  )

  const DEPLOYMENT_SETTINGS_SUMMARY_CLASS =
    'flex flex-wrap items-center gap-x-(--spacing-sm) gap-y-(--spacing-2xs) px-(--spacing-md) pb-(--spacing-md) ' +
    '@lg/band:pointer-events-none @lg/band:absolute @lg/band:inset-y-0 @lg/band:end-0 @lg/band:max-w-[calc(100%-12rem)] @lg/band:justify-end @lg/band:px-0 @lg/band:pe-(--spacing-md) ' +
    '@lg/band:pb-0'
</script>

<template>
  <div
    class="@container/band flex min-h-(--height-bar-md) flex-wrap items-center gap-x-(--spacing-md) gap-y-(--spacing-xs) border-t border-(--border-muted) bg-(--bg-canvas)"
  >
    <Accordion
      type="single"
      icon-position="leading"
      collapsible
    >
      <Accordion.Item value="deployment-settings">
        <div class="relative">
          <Accordion.Trigger :heading-level="3">
            <span class="flex min-h-(--height-bar-md) items-center">
              <span class="text-label-md text-(--text-default)">{{ copy.deploymentSettings }}</span>
            </span>
          </Accordion.Trigger>

          <div :class="DEPLOYMENT_SETTINGS_SUMMARY_CLASS">
            <Tag
              v-if="sharedWith.length"
              :label="copy.sharedServices(sharedWith.length + 1)"
              severity="warning"
              size="medium"
              class="shrink-0"
            />
            <div class="pointer-events-auto">
              <TableCellLink
                v-if="setting.href"
                :label="setting.name"
                :href="setting.href"
                :destination="copy.buildDeploymentSettings"
              />
              <span
                v-else
                class="text-body-sm text-(--text-default)"
                >{{ setting.name }}</span
              >
            </div>
          </div>
        </div>

        <Accordion.Content>
          <div v-if="sharedWith.length">
            <Alert
              severity="warning"
              size="small"
              :label="copy.sharedSettingWarning(sharedWith.join(', '))"
            />
          </div>

          <div
            class="grid grid-cols-1 gap-(--spacing-lg) px-(--spacing-md) pt-(--spacing-xs) pb-(--spacing-md) sm:grid-cols-2 lg:grid-cols-4"
          >
            <div
              v-for="policy in policies"
              :key="policy.label"
              class="flex min-w-0 flex-col gap-(--spacing-2xs)"
            >
              <span class="text-label-sm text-(--text-muted)">{{ policy.label }}</span>
              <span class="flex min-w-0 items-center gap-(--spacing-2xs)">
                <span class="truncate text-body-sm text-(--text-default)">
                  {{ policy.value }}
                </span>
              </span>
            </div>
            <div
              v-for="capability in capabilities"
              :key="capability.label"
              class="flex min-w-0 flex-col gap-(--spacing-2xs)"
            >
              <span class="text-label-sm text-(--text-muted)">{{ capability.label }}</span>
              <span class="flex min-w-0 items-center gap-(--spacing-2xs)">
                <svg
                  v-if="capability.enabled"
                  class="h-(--size-4) w-(--size-4) shrink-0 text-(--success-mark)"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  fill-rule="evenodd"
                  aria-hidden="true"
                >
                  <path
                    d="M8 0a8 8 0 100 16A8 8 0 008 0z M11.53 5.47a.75.75 0 010 1.06l-4 4a.75.75 0 01-1.06 0l-2-2a.75.75 0 011.06-1.06L7 8.94l3.47-3.47a.75.75 0 011.06 0z"
                  />
                </svg>
                <span class="truncate text-body-sm text-(--text-default)">
                  {{ capability.enabled ? copy.enabled : copy.disabled }}
                </span>
              </span>
            </div>
          </div>
        </Accordion.Content>
      </Accordion.Item>
    </Accordion>
  </div>
</template>
