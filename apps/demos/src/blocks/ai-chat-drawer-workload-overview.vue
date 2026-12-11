<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import PageHeader from '@aziontech/ui/page-header'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import { computed } from 'vue'

  import { CHAT_DRAWER_COPY, type ChatDrawerCopy } from './ai-chat-drawer.chat-drawer-copy'
  import { sampleWorkload } from './ai-chat-drawer.sample'

  const props = withDefaults(
    defineProps<{
      open: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<ChatDrawerCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{ open: [] }>()

  const copy = computed<ChatDrawerCopy>(() => ({ ...CHAT_DRAWER_COPY, ...props.labels }))
</script>

<template>
  <div class="layout-column layout-boundary flex min-w-0 flex-col">
    <div class="layout-section-start flex flex-col gap-(--layout-section-gap)">
      <PageHeader
        :title="sampleWorkload.name"
        :description="sampleWorkload.description"
      >
        <template #actions>
          <Button
            :label="copy.agent"
            variant="outline"
            size="medium"
            icon="az az-ask-azion"
            :aria-expanded="open ? 'true' : 'false'"
            @click="emit('open')"
          />
        </template>
      </PageHeader>
      <Card>
        <template #default>
          <div class="p-(--spacing-md)">
            <KeyValueList
              :columns="3"
              :aria-label="copy.workloadDetails"
            >
              <KeyValueList.Item :label="copy.status">
                <StatusIndicator
                  severity="danger"
                  :label="sampleWorkload.status"
                />
              </KeyValueList.Item>
              <KeyValueList.Item :label="copy.domains">{{
                sampleWorkload.domains
              }}</KeyValueList.Item>
              <KeyValueList.Item :label="copy.origin">{{
                sampleWorkload.origin
              }}</KeyValueList.Item>
              <KeyValueList.Item :label="copy.cacheHitRatio">{{
                sampleWorkload.cacheHitRatio
              }}</KeyValueList.Item>
              <KeyValueList.Item :label="copy.lastDeployment">{{
                sampleWorkload.lastDeployment
              }}</KeyValueList.Item>
              <KeyValueList.Item :label="copy.region">{{
                sampleWorkload.region
              }}</KeyValueList.Item>
            </KeyValueList>
          </div>
        </template>
      </Card>
    </div>
  </div>
</template>
