<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Tag from '@aziontech/ui/tag'
  import { ref } from 'vue'

  import { optionLabel } from './edit-resource.option-label'
  import { sampleLinkedEnvironments as linkedEnvironments } from './edit-resource.sample'
  import { useDeployableSettingsContext } from './edit-resource.use-deployable-settings'
  import DeployableMtlsGroup from './edit-resource-deployable-mtls-group.vue'
  import DeployableProtocolGroup from './edit-resource-deployable-protocol-group.vue'

  const { form, saving } = useDeployableSettingsContext()

  const advancedOpen = ref(false)
  const settingName = (value: string) =>
    optionLabel(linkedEnvironments.flatMap((environment) => environment.options))(value)
</script>

<template>
  <SettingsGroup
    label="Advanced settings"
    hint="Deployment Settings, protocols and mutual authentication, which most workloads never change."
    anchor="advanced-settings"
    v-model:open="advancedOpen"
    collapsible
  >
    <div class="flex min-w-0 flex-col">
      <SettingsGroup
        label="Deployment Settings"
        hint="The shared configuration each environment of this workload deploys with, linked automatically by its deployment policy."
        anchor="deployment-settings"
      >
        <div class="flex min-w-0 flex-col gap-(--spacing-md)">
          <Alert
            severity="info"
            size="small"
            action-label="Manage deployment settings"
          >
            Deployment Settings centralize the services, policies and error pages that environments
            share. Every environment a domain answers in is linked to one automatically, matching
            that environment’s deployment policy.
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
                        label="Linked automatically"
                      />
                      <span class="text-body-xs text-(--text-muted)"
                        >Only {{ environment.policy }} Deployment Settings can be linked to this
                        environment.</span
                      >
                    </span>
                  </template>
                  <Select
                    :options="environment.options"
                    :model-value="
                      form.deploymentSettings[environment.name] ?? environment.settingsId
                    "
                    size="large"
                    class="w-full"
                    placeholder="Select a deployment setting"
                    :readonly="saving"
                    :display-value="settingName"
                    @update:model-value="form.deploymentSettings[environment.name] = $event"
                  >
                    <Select.Trigger
                      class="w-full"
                      :aria-label="`Deployment Settings for ${environment.name}`"
                    />
                    <Select.Content />
                  </Select>
                </SettingsRow>
              </Item.List>
            </template>
          </Card>
        </div>
      </SettingsGroup>

      <DeployableProtocolGroup />

      <DeployableMtlsGroup />
    </div>
  </SettingsGroup>
</template>
