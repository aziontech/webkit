<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import CopyButton from '@aziontech/ui/copy-button'
  import Item from '@aziontech/ui/item'
  import PasswordInput from '@aziontech/ui/password-input'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './detail-resource.resource-copy'

  export interface BuildTokenGroupProps {
    /** The API token the build deploys with; shown masked, with a copy button. */
    token: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<BuildTokenGroupProps>(), { labels: () => ({}) })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
</script>

<template>
  <SettingsGroup
    :label="copy.deployment"
    :hint="copy.deploymentTokenHint"
    anchor="deployment"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            :title="copy.apiToken"
            :description="copy.apiTokenDescription"
            stackable
          >
            <div class="flex w-full items-center gap-(--spacing-xs)">
              <div class="min-w-0 flex-1">
                <PasswordInput
                  :model-value="token"
                  :aria-label="copy.apiToken"
                  autocomplete="off"
                  monospace
                  readonly
                />
              </div>
              <CopyButton
                variant="outline"
                size="large"
                :value="token"
                :aria-label="copy.copyApiToken"
              />
            </div>
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
