<script setup lang="ts">
  import AppLayout from '@aziontech/ui/app-layout'
  import Card from '@aziontech/ui/card'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import PageHeader from '@aziontech/ui/page-header'
  import StatusIndicator from '@aziontech/ui/status-indicator'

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
            title="storefront"
            description="Workload, Production"
          />
          <Card>
            <KeyValueList
              :columns="2"
              aria-label="Workload details"
            >
              <KeyValueList.Item label="Status">
                <StatusIndicator
                  severity="danger"
                  label="Errors above 4%"
                />
              </KeyValueList.Item>
              <KeyValueList.Item label="Domains"
                >www.example.com, shop.example.com</KeyValueList.Item
              >
              <KeyValueList.Item label="Origin">api.example.com</KeyValueList.Item>
              <KeyValueList.Item label="Last deployment">Today, 13:58</KeyValueList.Item>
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
