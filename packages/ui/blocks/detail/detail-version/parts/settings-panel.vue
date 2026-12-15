<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Card from '@aziontech/ui/card'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import PageHeader from '@aziontech/ui/page-header'
  import ScrollArea from '@aziontech/ui/scroll-area'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Switch from '@aziontech/ui/switch'
  import Tag from '@aziontech/ui/tag'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import type { VersionDetailSettings, VersionDetailState } from '../detail-version.vue'
  import { readonlyNotice } from '../detail-version-states'
  import { isEditableState } from '../lib/version-actions'
  import { VERSION_COPY, type VersionCopy } from '../version-copy'

  export interface SettingsPanelProps {
    /** Resource name, read in the fieldset legend. */
    resourceName: string
    /** Version name, read in the fieldset legend. */
    versionName: string
    /** Lifecycle state of the version; only a draft or a failed build is editable. */
    state: VersionDetailState
    /** Why the version cannot change, shown in the read-only notice; empty uses a line for its state. */
    readonlyReason?: string
    /** The page can't tell which version serves, so a built version reads as one to deploy, never to revert to. */
    liveUnknown?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VersionCopy>
  }

  const props = withDefaults(defineProps<SettingsPanelProps>(), {
    readonlyReason: '',
    liveUnknown: false,
    labels: () => ({})
  })

  const copy = computed<VersionCopy>(() => ({ ...VERSION_COPY, ...props.labels }))
  const isDraft = computed(() => isEditableState(props.state))
  const notice = computed(() =>
    readonlyNotice(props.state, props.readonlyReason, copy.value, props.liveUnknown)
  )

  const form = defineModel<VersionDetailSettings>('form', { required: true })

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
        <component
          :is="isDraft ? 'form' : 'div'"
          class="flex min-h-full flex-col"
          :aria-label="isDraft ? copy.mainSettings : undefined"
          :novalidate="isDraft || undefined"
          :data-readonly="isDraft ? null : ''"
          @submit.prevent
        >
          <div
            class="layout-column-form layout-boundary-inline flex min-w-0 flex-col pb-(--layout-section-gap) pt-(--layout-section-gap)"
          >
            <PageHeader
              :title="copy.settingsTitle"
              :description="isDraft ? copy.settingsDescription : copy.settingsDescriptionReadonly"
              size="small"
              :heading-level="2"
            >
              <template
                v-if="!isDraft"
                #meta
              >
                <Tag
                  :label="copy.readOnly"
                  icon="az az-lock"
                  severity="neutral"
                  size="small"
                />
              </template>
            </PageHeader>

            <Alert
              v-if="!isDraft"
              class="mt-(--layout-group-gap)"
              severity="info"
              icon="az az-lock"
              :label="notice"
            />

            <component
              :is="isDraft ? 'fieldset' : 'div'"
              class="mx-0 mt-(--layout-section-gap) flex min-w-0 flex-col border-0 p-0"
            >
              <legend
                v-if="isDraft"
                class="sr-only"
              >
                {{ copy.mainSettingsLegend(resourceName, versionName) }}
              </legend>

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
                        :variant="isDraft ? 'field' : 'compact'"
                        :required="isDraft"
                      >
                        <span
                          v-if="!isDraft"
                          class="min-w-0 break-words text-body-sm text-(--text-default)"
                          >{{ form.name }}</span
                        >
                        <Input
                          v-else
                          v-model="form.name"
                          required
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
                        <StatusIndicator
                          v-if="!isDraft"
                          :severity="form.active ? 'success' : 'neutral'"
                          :label="form.active ? copy.active : copy.inactive"
                        />
                        <Switch
                          v-else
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
                        <StatusIndicator
                          v-if="!isDraft"
                          :severity="form.modules[mod.key] ? 'success' : 'neutral'"
                          :label="form.modules[mod.key] ? copy.moduleOn : copy.moduleOff"
                        />
                        <Switch
                          v-else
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
                        :description="copy.webSocketProxyDescription"
                        variant="compact"
                      >
                        <template #title>
                          {{ copy.webSocketProxy }}
                          <Tag
                            :label="copy.upgradeToPro"
                            variant="accent"
                            size="small"
                          />
                        </template>
                        <StatusIndicator
                          v-if="!isDraft"
                          :severity="form.modules.web_socket_proxy ? 'success' : 'neutral'"
                          :label="form.modules.web_socket_proxy ? copy.moduleOn : copy.moduleOff"
                        />
                        <Tooltip
                          v-else
                          :content="copy.upgradeToProHint"
                        >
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
            </component>
          </div>
        </component>
      </div>
    </ScrollArea>
  </section>
</template>
