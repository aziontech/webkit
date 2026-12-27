<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import Tag from '@aziontech/ui/tag'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './edit-resource.resource-copy'
  import { subscriptionModules } from './edit-resource.resource-options'

  export interface ProjectSubscriptionGroupProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ProjectSubscriptionGroupProps>(), {
    labels: () => ({})
  })

  const modules = defineModel<Record<string, boolean>>('modules', { required: true })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
</script>

<template>
  <SettingsGroup
    :label="copy.subscriptionModulesLabel"
    :hint="copy.subscriptionModulesHint"
    anchor="subscription-modules"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            v-for="mod in subscriptionModules(copy)"
            :key="mod.key"
            :title="mod.title"
            :description="mod.description"
            variant="compact"
          >
            <template #title>
              {{ mod.title }}
              <Tag
                :label="copy.upgradeToPro"
                variant="accent"
                size="small"
              />
            </template>
            <Tooltip :content="copy.upgradeToProHint">
              <Switch
                v-model="modules[mod.key]"
                readonly
                :aria-label="mod.title"
              />
            </Tooltip>
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
