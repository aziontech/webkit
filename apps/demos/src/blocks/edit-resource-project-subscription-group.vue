<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import Link from '@aziontech/ui/link'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './edit-resource.resource-copy'
  import { sampleSubscriptionModules } from './edit-resource.sample'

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
            v-for="mod in sampleSubscriptionModules"
            :key="mod.key"
            :title="mod.title"
            variant="compact"
          >
            <template #description>
              <span class="flex flex-col items-start gap-(--spacing-2xs)">
                <span>{{ mod.description }}</span>
                <span class="sm:hidden">
                  <Link
                    :label="copy.contactSales"
                    href="https://example.com/contact-sales"
                    target="_blank"
                    size="small"
                    :aria-label="copy.contactSalesAbout(mod.title)"
                  />
                </span>
              </span>
            </template>
            <div class="flex items-center gap-(--spacing-sm)">
              <span class="max-sm:hidden">
                <Link
                  :label="copy.contactSales"
                  href="https://example.com/contact-sales"
                  target="_blank"
                  size="small"
                  :aria-label="copy.contactSalesAbout(mod.title)"
                />
              </span>
              <Tooltip :content="copy.contactSalesHint">
                <Switch
                  v-model="modules[mod.key]"
                  readonly
                  :aria-label="mod.title"
                />
              </Tooltip>
            </div>
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
