<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Card from '@aziontech/ui/card'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import Link from '@aziontech/ui/link'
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

  export interface SettingsPanelProps {
    /** Resource name, read in the fieldset legend. */
    resourceName: string
    /** Version name, read in the fieldset legend. */
    versionName: string
    /** Lifecycle state of the version; anything but a draft is read-only. */
    state: VersionDetailState
    /** Why the version cannot change, shown in the read-only notice; empty uses a line for its state. */
    readonlyReason?: string
  }

  const props = withDefaults(defineProps<SettingsPanelProps>(), { readonlyReason: '' })

  const isDraft = computed(() => props.state === 'draft')
  const notice = computed(() => readonlyNotice(props.state, props.readonlyReason))

  const form = defineModel<VersionDetailSettings>('form', { required: true })

  const defaultModules = [
    {
      key: 'protocol_optimization',
      title: 'Protocol Optimization',
      description: 'Optimize protocols and manage dynamic content delivery.'
    },
    { key: 'cache', title: 'Cache', description: 'Customize advanced cache settings.' },
    {
      key: 'device_detection',
      title: 'Device Detection',
      description: 'Detect device types to configure responsive rules.'
    },
    {
      key: 'custom_code',
      title: 'Custom Code',
      description: 'Run your own code on every request.'
    },
    {
      key: 'image_optimization',
      title: 'Image Optimization',
      description: 'Enable dynamic image editing options.'
    },
    {
      key: 'load_balancing',
      title: 'Load Balancing',
      description:
        'Balance traffic to your origins ensuring reliability and network congestion control.'
    }
  ]
</script>

<template>
  <section
    class="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] transition-opacity duration-moderate-01 ease-productive-entrance data-processing:opacity-32 motion-reduce:transition-none"
  >
    <ScrollArea
      aria-label="Version settings"
      fade
    >
      <div class="flex min-h-full flex-col">
        <component
          :is="isDraft ? 'form' : 'div'"
          class="flex min-h-full flex-col"
          :aria-label="isDraft ? 'Main settings' : undefined"
          :novalidate="isDraft || undefined"
          :data-readonly="isDraft ? null : ''"
          @submit.prevent
        >
          <div
            class="layout-column-form layout-boundary-inline flex min-w-0 flex-col pb-(--layout-section-gap) pt-(--layout-section-gap)"
          >
            <PageHeader
              title="Settings"
              :description="
                isDraft
                  ? 'Core configuration for this resource.'
                  : 'Core configuration this version runs with.'
              "
              size="small"
              :heading-level="2"
            >
              <template
                v-if="!isDraft"
                #meta
              >
                <Tag
                  label="Read-only"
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
                {{ resourceName }} {{ versionName }} main settings
              </legend>

              <SettingsGroup
                label="General"
                hint="How this resource is identified across the console, and whether it is serving traffic."
                anchor="general"
              >
                <Card :padded="false">
                  <template #default>
                    <Item.List>
                      <SettingsRow
                        title="Name"
                        description="A unique and descriptive name to identify the resource."
                      >
                        <span
                          v-if="!isDraft"
                          class="min-w-0 break-words text-body-md text-(--text-default)"
                          >{{ form.name }}</span
                        >
                        <Input
                          v-else
                          v-model="form.name"
                          size="large"
                          class="w-full"
                          aria-label="Name"
                        />
                      </SettingsRow>
                      <SettingsRow
                        title="Active"
                        description="When disabled, the resource stops serving traffic."
                        variant="compact"
                      >
                        <StatusIndicator
                          v-if="!isDraft"
                          :severity="form.active ? 'success' : 'neutral'"
                          :label="form.active ? 'Active' : 'Inactive'"
                        />
                        <Switch
                          v-else
                          v-model="form.active"
                          aria-label="Active"
                        />
                      </SettingsRow>
                    </Item.List>
                  </template>
                </Card>
              </SettingsGroup>

              <SettingsGroup
                label="Modules"
                hint="The capabilities this resource runs with, each of which can be toggled here."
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
                          :label="form.modules[mod.key] ? 'On' : 'Off'"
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
                label="Subscription modules"
                hint="Paid add-ons that are activated with sales, not from this page."
                anchor="subscription-modules"
              >
                <Card :padded="false">
                  <template #default>
                    <Item.List>
                      <SettingsRow
                        title="WebSocket Proxy"
                        variant="compact"
                      >
                        <template #description>
                          Enhance real-time data exchange between your resource and backend services
                          using the WebSocket protocol.
                          <Link
                            href="https://example.com/contact-sales"
                            target="_blank"
                            inline
                            >Contact sales</Link
                          >
                        </template>
                        <StatusIndicator
                          v-if="!isDraft"
                          :severity="form.modules.web_socket_proxy ? 'success' : 'neutral'"
                          :label="form.modules.web_socket_proxy ? 'On' : 'Off'"
                        />
                        <Tooltip
                          v-else
                          content="Contact sales to activate this module."
                        >
                          <Switch
                            v-model="form.modules.web_socket_proxy"
                            readonly
                            aria-label="WebSocket Proxy"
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
