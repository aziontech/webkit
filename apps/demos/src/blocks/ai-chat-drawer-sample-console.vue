<script setup lang="ts">
  import AppLayout from '@aziontech/ui/app-layout'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import PageHeader from '@aziontech/ui/page-header'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import { onMounted, watch } from 'vue'

  import { sampleConsole as copy } from './ai-chat-drawer.sample'

  export interface SampleConsoleProps {
    /** The assistant of the page: Agent opens it, and a narrow window starts with it open. */
    chat?: { shown: () => boolean; toggle: () => void } | null
  }

  const props = withDefaults(defineProps<SampleConsoleProps>(), { chat: null })

  defineSlots<{
    /** The docked panels of the console. */
    default(): unknown
  }>()

  onMounted(() => {
    if (!window.matchMedia('(width < 1024px)').matches) return
    const stop = watch(
      () => props.chat?.shown(),
      (shown) => {
        if (shown !== false) return
        stop()
        props.chat?.toggle()
      },
      { flush: 'post' }
    )
  })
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
          >
            <template
              v-if="chat"
              #actions
            >
              <Button
                :label="copy.agent"
                variant="outline"
                size="medium"
                icon="az az-ask-azion"
                :aria-expanded="chat.shown() ? 'true' : 'false'"
                @click="chat.toggle()"
              />
            </template>
          </PageHeader>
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
