<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Skeleton from '@aziontech/ui/skeleton'
  import Switch from '@aziontech/ui/switch'
  import { computed } from 'vue'

  import {
    bindingLabel,
    bindingPolicies,
    deploymentLabel,
    deploymentPolicies
  } from './account-deployment-settings.deployment-policies'
  import {
    DEPLOYMENT_SETTINGS_COPY,
    type DeploymentSettingsCopy
  } from './account-deployment-settings.deployment-settings-copy'
  import type { DeploymentSettingsDefaultsValues } from './account-deployment-settings.vue'

  export interface DeploymentDefaultsGroupProps {
    /** The first load is in flight: skeletons replace the controls. */
    firstLoad: boolean
    /** The defaults save is in flight. */
    saving: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DeploymentSettingsCopy>
  }

  const props = withDefaults(defineProps<DeploymentDefaultsGroupProps>(), {
    labels: () => ({})
  })

  const form = defineModel<DeploymentSettingsDefaultsValues>('form', { required: true })

  const copy = computed<DeploymentSettingsCopy>(() => ({
    ...DEPLOYMENT_SETTINGS_COPY,
    ...props.labels
  }))
</script>

<template>
  <SettingsGroup
    :label="copy.defaultsLabel"
    anchor="new-service-defaults"
    :hint="copy.defaultsHint"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            :title="copy.bindingPolicy"
            :description="copy.bindingPolicyDescription"
          >
            <Skeleton
              v-if="firstLoad"
              height="2.5rem"
            />
            <Select
              :options="bindingPolicies(copy)"
              v-else
              v-model="form.bindingPolicy"
              size="large"
              class="w-full"
              :disabled="saving"
              :display-value="(value: unknown) => bindingLabel(copy, value)"
            >
              <Select.Trigger :aria-label="copy.bindingPolicy" />
              <Select.Content />
            </Select>
          </SettingsRow>
          <SettingsRow
            :title="copy.deploymentPolicy"
            :description="copy.deploymentPolicyDescription"
          >
            <Skeleton
              v-if="firstLoad"
              height="2.5rem"
            />
            <Select
              :options="deploymentPolicies(copy)"
              v-else
              v-model="form.deploymentPolicy"
              size="large"
              class="w-full"
              :disabled="saving"
              :display-value="(value: unknown) => deploymentLabel(copy, value)"
            >
              <Select.Trigger :aria-label="copy.deploymentPolicy" />
              <Select.Content />
            </Select>
          </SettingsRow>
          <SettingsRow
            :title="copy.applyToExisting"
            :description="copy.applyToExistingDescription"
            variant="compact"
          >
            <Switch
              v-model="form.applyToExisting"
              :disabled="saving || firstLoad"
              :aria-label="copy.applyToExisting"
            />
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
