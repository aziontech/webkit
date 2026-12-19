<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Tag from '@aziontech/ui/tag'
  import { computed, ref } from 'vue'

  import { optionLabel } from './edit-resource.option-label'
  import { RESOURCE_COPY, type ResourceCopy } from './edit-resource.resource-copy'
  import { sampleLinkedEnvironments as linkedEnvironments } from './edit-resource.sample'
  import { useDeployableSettingsContext } from './edit-resource.use-deployable-settings'
  import DeployableMtlsGroup from './edit-resource-deployable-mtls-group.vue'
  import DeployableProtocolGroup from './edit-resource-deployable-protocol-group.vue'

  export interface DeployableAdvancedGroupProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<DeployableAdvancedGroupProps>(), {
    labels: () => ({})
  })

  const { form, saving } = useDeployableSettingsContext()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const advancedOpen = ref(false)
  const settingName = (value: string) =>
    optionLabel(linkedEnvironments.flatMap((environment) => environment.options))(value)
</script>

<template>
  <SettingsGroup
    :label="copy.advancedLabel"
    :hint="copy.advancedHint"
    anchor="advanced-settings"
    v-model:open="advancedOpen"
    collapsible
  >
    <div class="flex min-w-0 flex-col">
      <SettingsGroup
        :label="copy.deploymentSettingsLabel"
        :hint="copy.deploymentSettingsHint"
        anchor="deployment-settings"
      >
        <div class="flex min-w-0 flex-col gap-(--spacing-md)">
          <Alert
            severity="info"
            size="small"
            :action-label="copy.manageDeploymentSettings"
          >
            {{ copy.deploymentSettingsInfo }}
          </Alert>

          <Card :padded="false">
            <template #default>
              <Item.List>
                <SettingsRow
                  v-for="environment in linkedEnvironments"
                  :key="environment.name"
                  :title="environment.name"
                >
                  <template #description>
                    <span class="flex flex-wrap items-center gap-(--spacing-xs)">
                      <Tag
                        severity="info"
                        size="small"
                        :label="environment.policy"
                      />
                      <Tag
                        v-if="environment.auto && !form.deploymentSettings[environment.name]"
                        severity="neutral"
                        size="small"
                        :label="copy.linkedAutomatically"
                      />
                      <span class="text-body-xs text-(--text-muted)">{{
                        copy.deploymentSettingsPolicyOnly(environment.policy)
                      }}</span>
                    </span>
                  </template>
                  <Select
                    :options="environment.options"
                    :model-value="
                      form.deploymentSettings[environment.name] ?? environment.settingsId
                    "
                    size="large"
                    class="w-full"
                    :placeholder="copy.deploymentSettingPlaceholder"
                    :readonly="saving"
                    :display-value="settingName"
                    @update:model-value="form.deploymentSettings[environment.name] = $event"
                  >
                    <Select.Trigger
                      class="w-full"
                      :aria-label="copy.deploymentSettingsFor(environment.name)"
                    />
                    <Select.Content />
                  </Select>
                </SettingsRow>
              </Item.List>
            </template>
          </Card>
        </div>
      </SettingsGroup>

      <DeployableProtocolGroup :labels="labels" />

      <DeployableMtlsGroup :labels="labels" />
    </div>
  </SettingsGroup>
</template>
