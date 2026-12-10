<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import Link from '@aziontech/ui/link'
  import PageHeader from '@aziontech/ui/page-header'
  import ScrollArea from '@aziontech/ui/scroll-area'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import type { VersionDetailSettings } from '../detail-version.vue'
  import { VERSION_COPY, type VersionCopy } from '../version-copy'

  export interface SettingsPanelProps {
    /** Resource name, read in the fieldset legend. */
    resourceName: string
    /** Version name, read in the fieldset legend. */
    versionName: string
    /** Whether the version is an editable draft. */
    isDraft: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VersionCopy>
  }

  const props = withDefaults(defineProps<SettingsPanelProps>(), { labels: () => ({}) })

  const form = defineModel<VersionDetailSettings>('form', { required: true })

  const copy = computed<VersionCopy>(() => ({ ...VERSION_COPY, ...props.labels }))

  const defaultModules = computed(() => [
    {
      key: 'protocol_optimization',
      title: copy.value.moduleProtocolOptimization,
      description: copy.value.moduleProtocolOptimizationDescription
    },
    { key: 'cache', title: copy.value.moduleCache, description: copy.value.moduleCacheDescription },
    {
      key: 'device_detection',
      title: copy.value.moduleDeviceDetection,
      description: copy.value.moduleDeviceDetectionDescription
    },
    {
      key: 'custom_code',
      title: copy.value.moduleCustomCode,
      description: copy.value.moduleCustomCodeDescription
    },
    {
      key: 'image_optimization',
      title: copy.value.moduleImageOptimization,
      description: copy.value.moduleImageOptimizationDescription
    },
    {
      key: 'load_balancing',
      title: copy.value.moduleLoadBalancing,
      description: copy.value.moduleLoadBalancingDescription
    }
  ])
</script>

<template>
  <section
    class="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] transition-opacity duration-moderate-01 ease-productive-entrance data-processing:opacity-32 motion-reduce:transition-none"
  >
    <ScrollArea
      :aria-label="copy.settingsPaneLabel"
      fade
    >
      <div class="flex min-h-full flex-col">
        <fieldset
          :disabled="!isDraft"
          class="contents"
        >
          <legend class="sr-only">
            {{ resourceName }} {{ versionName }}{{ isDraft ? '' : copy.readOnlyLegend }}
          </legend>
          <form
            class="flex min-h-full flex-col"
            :aria-label="copy.mainSettings"
            novalidate
            @submit.prevent
          >
            <div
              class="layout-column-form layout-boundary-inline flex min-w-0 flex-col pb-(--layout-section-gap) pt-(--layout-section-gap)"
            >
              <PageHeader
                :title="copy.settingsTitle"
                :description="copy.settingsDescription"
                size="small"
              />

              <fieldset class="mx-0 mt-(--layout-section-gap) flex min-w-0 flex-col border-0 p-0">
                <legend class="sr-only">{{ copy.mainSettings }}</legend>

                <SettingsGroup
                  :label="copy.generalGroup"
                  :hint="copy.generalHint"
                  anchor="general"
                >
                  <Card :padded="false">
                    <template #default>
                      <Item.List>
                        <SettingsRow
                          :title="copy.nameTitle"
                          :description="copy.nameDescription"
                        >
                          <Input
                            v-model="form.name"
                            size="large"
                            class="w-full"
                            :aria-label="copy.nameTitle"
                          />
                        </SettingsRow>
                        <SettingsRow
                          :title="copy.activeTitle"
                          :description="copy.activeDescription"
                          variant="compact"
                        >
                          <Switch
                            v-model="form.active"
                            :aria-label="copy.activeTitle"
                          />
                        </SettingsRow>
                      </Item.List>
                    </template>
                  </Card>
                </SettingsGroup>

                <SettingsGroup
                  :label="copy.modulesGroup"
                  :hint="copy.modulesHint"
                  anchor="modules"
                >
                  <Card :padded="false">
                    <template #default>
                      <Item.List>
                        <SettingsRow
                          v-for="mod in defaultModules"
                          :key="mod.key"
                          :title="mod.title"
                          :description="mod.description"
                          variant="compact"
                        >
                          <Switch
                            v-model="form.modules[mod.key]"
                            :aria-label="mod.title"
                          />
                        </SettingsRow>
                      </Item.List>
                    </template>
                  </Card>
                </SettingsGroup>

                <SettingsGroup
                  :label="copy.subscriptionGroup"
                  :hint="copy.subscriptionHint"
                  anchor="subscription-modules"
                >
                  <Card :padded="false">
                    <template #default>
                      <Item.List>
                        <SettingsRow
                          :title="copy.webSocketProxy"
                          variant="compact"
                        >
                          <template #description>
                            {{ copy.webSocketProxyDescription }}
                            <Link
                              href="https://example.com/contact-sales"
                              target="_blank"
                              inline
                              >{{ copy.contactSales }}</Link
                            >
                          </template>
                          <Tooltip :content="copy.contactSalesHint">
                            <Switch
                              v-model="form.modules.web_socket_proxy"
                              readonly
                              :aria-label="copy.webSocketProxy"
                            />
                          </Tooltip>
                        </SettingsRow>
                      </Item.List>
                    </template>
                  </Card>
                </SettingsGroup>
              </fieldset>
            </div>
          </form>
        </fieldset>
      </div>
    </ScrollArea>
  </section>
</template>
