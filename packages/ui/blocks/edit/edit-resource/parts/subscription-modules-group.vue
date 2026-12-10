<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import Link from '@aziontech/ui/link'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import Tooltip from '@aziontech/ui/tooltip'

  import { sampleSubscriptionModules } from '../sample'

  export interface SubscriptionModulesGroupProps {
    /** Which modules are on, by module key; the switches only show it, sales turns them on. */
    modules?: Record<string, boolean>
  }

  withDefaults(defineProps<SubscriptionModulesGroupProps>(), {
    modules: () => ({})
  })
</script>

<template>
  <SettingsGroup
    label="Subscription modules"
    hint="Paid add-ons that are activated with sales, not from this page."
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
                    label="Contact sales"
                    href="https://example.com/contact-sales"
                    target="_blank"
                    size="small"
                    :aria-label="`Contact sales about ${mod.title}`"
                  />
                </span>
              </span>
            </template>
            <div class="flex items-center gap-(--spacing-sm)">
              <span class="max-sm:hidden">
                <Link
                  label="Contact sales"
                  href="https://example.com/contact-sales"
                  target="_blank"
                  size="small"
                  :aria-label="`Contact sales about ${mod.title}`"
                />
              </span>
              <Tooltip content="Contact sales to activate this module.">
                <Switch
                  :model-value="modules[mod.key]"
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
