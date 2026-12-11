<script setup lang="ts">
  import Accordion from '@aziontech/ui/accordion'
  import Alert from '@aziontech/ui/alert'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import OutcomeIcon from '@aziontech/ui/outcome-icon'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  /** One setting of a deployment setting: a value, or a capability that is on or off. */
  export interface DeploymentSettingsField {
    /** The name of the setting. */
    label: string
    /** Its value, for a setting that picks one. */
    value?: string
    /** On or off, for a capability; shows an Enabled or Disabled outcome mark. */
    enabled?: boolean
  }

  export interface DeploymentSettingsBandProps {
    /** The name of the deployment setting. */
    name: string
    /** The in-app route that opens the setting. */
    to: string
    /** The settings it holds, in order. */
    fields: DeploymentSettingsField[]
    /** The other workloads that deploy with the same setting. */
    sharedWith?: string[]
  }

  const props = withDefaults(defineProps<DeploymentSettingsBandProps>(), {
    sharedWith: () => []
  })

  const SUMMARY_CLASS =
    'flex flex-wrap items-center gap-x-(--spacing-sm) gap-y-(--spacing-2xs) px-(--spacing-md) pb-(--spacing-md) ' +
    '@lg/band:pointer-events-none @lg/band:absolute @lg/band:inset-y-0 @lg/band:end-0 @lg/band:max-w-[calc(100%-12rem)] @lg/band:justify-end @lg/band:px-0 @lg/band:pe-(--spacing-md) ' +
    '@lg/band:pb-0'

  const shared = computed(() => props.sharedWith.length > 0)

  const others = computed(() =>
    new Intl.ListFormat('en', { type: 'conjunction' }).format(
      props.sharedWith.length > 3
        ? [...props.sharedWith.slice(0, 3), `${props.sharedWith.length - 3} more`]
        : props.sharedWith
    )
  )
</script>

<template>
  <div
    class="@container/band flex min-h-(--size-12) flex-wrap items-center gap-x-(--spacing-md) gap-y-(--spacing-xs) border-t border-(--border-muted) bg-(--bg-canvas)"
  >
    <Accordion
      type="single"
      icon-position="leading"
      collapsible
    >
      <Accordion.Item value="deployment-settings">
        <div class="relative">
          <Accordion.Trigger :heading-level="3">
            <span class="flex min-h-12 items-center">
              <span class="text-label-md text-(--text-default)">Deployment Settings</span>
            </span>
          </Accordion.Trigger>

          <div :class="SUMMARY_CLASS">
            <Tag
              v-if="shared"
              :label="`Shared by ${sharedWith.length + 1} workloads`"
              severity="warning"
              size="medium"
              class="shrink-0"
            />
            <div class="pointer-events-auto">
              <TableCellLink
                :label="name"
                :to="to"
                icon="az az-deploy-pillar"
                destination="Build and deployment settings"
              />
            </div>
          </div>
        </div>

        <Accordion.Content :padded="false">
          <div
            v-if="shared"
            class="px-(--spacing-md) pt-(--spacing-xs)"
          >
            <Alert
              severity="warning"
              size="small"
              :label="`This setting is shared, so a deploy with it also goes to ${others}.`"
            />
          </div>

          <div class="px-(--spacing-md) pt-(--spacing-xs) pb-(--spacing-md)">
            <KeyValueList
              :columns="4"
              :aria-label="`${name} deployment settings`"
            >
              <KeyValueList.Item
                v-for="field in fields"
                :key="field.label"
                :label="field.label"
              >
                <span
                  v-if="field.value === undefined && field.enabled !== undefined"
                  class="flex min-w-0 items-center gap-(--spacing-xs)"
                >
                  <OutcomeIcon
                    :severity="field.enabled ? 'success' : 'neutral'"
                    size="small"
                    aria-hidden="true"
                  />
                  <span :class="field.enabled ? '' : 'text-(--text-muted)'">{{
                    field.enabled ? 'Enabled' : 'Disabled'
                  }}</span>
                </span>
                <template v-else>{{ field.value }}</template>
              </KeyValueList.Item>
            </KeyValueList>
          </div>
        </Accordion.Content>
      </Accordion.Item>
    </Accordion>
  </div>
</template>
