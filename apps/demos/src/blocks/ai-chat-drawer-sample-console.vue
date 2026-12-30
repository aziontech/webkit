<script setup lang="ts">
  import AppLayout from '@aziontech/ui/app-layout'
  import Card from '@aziontech/ui/card'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import PageHeader from '@aziontech/ui/page-header'
  import StatusIndicator from '@aziontech/ui/status-indicator'

  import { sampleConsole as copy } from './ai-chat-drawer.sample'

  defineSlots<{
    /** The docked panels of the console. */
    default(): unknown
  }>()
</script>

<template>
  <div
    data-block="ai/ai-chat-drawer"
    class="h-dvh"
  >
    <AppLayout :compact-below="1024">
      <main class="layout-boundary">
        <div class="layout-column flex min-w-0 flex-col gap-(--layout-group-gap)">
          <PageHeader
            :title="copy.name"
            :description="copy.description"
          />
          <Card>
            <KeyValueList
              :columns="2"
              :aria-label="copy.details"
            >
              <KeyValueList.Item :label="copy.status">
                <StatusIndicator
                  severity="danger"
                  :label="copy.statusValue"
                />
              </KeyValueList.Item>
              <KeyValueList.Item :label="copy.domains">{{ copy.domainsValue }}</KeyValueList.Item>
              <KeyValueList.Item :label="copy.origin">{{ copy.originValue }}</KeyValueList.Item>
              <KeyValueList.Item :label="copy.deployment">{{
                copy.deploymentValue
              }}</KeyValueList.Item>
            </KeyValueList>
          </Card>
        </div>
      </main>
      <template #docked-panels>
        <slot />
      </template>
    </AppLayout>
  </div>
</template>
